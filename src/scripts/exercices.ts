import { decouperPhrase, normaliserReponse } from '../lib/grammaire';
import { lireReglages } from './reglages';

// Bloc « S'entraîner » : exercices interactifs regroupés par carte (toucher, choisir, écrire).
// Rien n'est enregistré : l'état vit dans la page et disparaît avec elle.

export type DonneesItem =
  | { type: 'toucher'; justes: number[] } // rangs des bons boutons parmi les boutons de la phrase
  | { type: 'choisir'; reponse: string }
  | { type: 'ecrire'; reponses: string[] };

/** Résultat d'une réponse : `avance` = un bon bouton touché, il en reste d'autres. */
export type Resultat = 'juste' | 'faux' | 'avance';

/** Rangs des bons boutons (`*`) parmi les boutons de la phrase : un mot en double n'est juste qu'à sa place. */
export function boutonsJustes(phrase: string): number[] {
  return decouperPhrase(phrase)
    .filter((s) => s.bouton)
    .flatMap((s, rang) => (s.juste ? [rang] : []));
}

/** Ce que lit le bouton « Écouter » : la consigne puis la phrase, sans crochets ni `*`, le blanc lu `motBlanc`. */
export function texteAEcouter(consigne: string | undefined, phrase: string | undefined, motBlanc: string): string {
  const lisible = phrase === undefined ? '' : decouperPhrase(phrase.replace(/_{3,}/g, motBlanc)).map((s) => s.texte).join('');
  return [consigne?.trim(), lisible.trim()]
    .filter(Boolean)
    .reduce<string>((tout, partie) => (!tout ? partie! : /[.!?…:]$/.test(tout) ? `${tout} ${partie}` : `${tout}. ${partie}`), '');
}

/** L'état d'un item, sans DOM : essais, boutons touchés, réussite. */
export class ItemExercice {
  essaisFaux = 0;
  reponseMontree = false;
  private touchesJustes = new Set<number>();
  private estReussi = false;

  constructor(private readonly donnees: DonneesItem) {}

  get reussi(): boolean {
    return this.estReussi;
  }

  /** Bons boutons déjà touchés (toucher), dans l'ordre de la phrase. */
  get touches(): number[] {
    return [...this.touchesJustes].sort((a, b) => a - b);
  }

  get verrouille(): boolean {
    return this.estReussi || this.reponseMontree;
  }

  /** « Voir la réponse » apparaît au deuxième essai faux, tant que l'item n'est pas fini. */
  get voirReponse(): boolean {
    return !this.verrouille && this.essaisFaux >= 2;
  }

  /** Rang du bouton (toucher), choix (choisir) ou saisie (écrire). `undefined` : réponse ignorée. */
  repondre(valeur: number | string): Resultat | undefined {
    if (this.verrouille) return undefined;
    const d = this.donnees;
    if (d.type === 'toucher') {
      const rang = Number(valeur);
      if (this.touchesJustes.has(rang)) return undefined;
      if (!d.justes.includes(rang)) return this.faux();
      this.touchesJustes.add(rang);
      if (d.justes.every((j) => this.touchesJustes.has(j))) return this.juste();
      return 'avance';
    }
    if (d.type === 'choisir') return String(valeur) === d.reponse ? this.juste() : this.faux();
    const saisie = normaliserReponse(String(valeur));
    if (!saisie) return undefined;
    return d.reponses.some((r) => normaliserReponse(r) === saisie) ? this.juste() : this.faux();
  }

  montrerReponse(): void {
    this.reponseMontree = true;
  }

  recommencer(): void {
    this.essaisFaux = 0;
    this.reponseMontree = false;
    this.touchesJustes.clear();
    this.estReussi = false;
  }

  private juste(): Resultat {
    this.estReussi = true;
    return 'juste';
  }

  private faux(): Resultat {
    this.essaisFaux++;
    return 'faux';
  }
}

function lireDonnees(item: HTMLElement): DonneesItem | undefined {
  const { type } = item.dataset;
  if (type === 'toucher') return { type, justes: [...item.querySelectorAll<HTMLElement>('.exo-mot[data-juste]')].map((b) => Number(b.dataset.rang)) };
  if (type === 'choisir') return { type, reponse: item.dataset.reponse ?? '' };
  if (type === 'ecrire') return { type, reponses: JSON.parse(item.dataset.reponses ?? '[]') as string[] };
  return undefined;
}

/** Montre les blocs « S'entraîner » (cachés sans JavaScript) et branche leurs items. */
export function activerExercices(racine: ParentNode = document): void {
  const synthese = 'speechSynthesis' in window ? window.speechSynthesis : undefined;
  const langue = document.documentElement.lang.startsWith('en') ? 'en-GB' : 'fr-FR';

  for (const bloc of racine.querySelectorAll<HTMLElement>('details.exercices .exo-corps')) {
    const remises: (() => void)[] = [];

    for (const item of bloc.querySelectorAll<HTMLElement>('.exo')) {
      const donnees = lireDonnees(item);
      if (!donnees) continue;
      const etat = new ItemExercice(donnees);
      const retour = item.querySelector<HTMLElement>('.exo-retour')!;
      const voir = item.querySelector<HTMLButtonElement>('.exo-voir')!;
      const reponse = item.querySelector<HTMLElement>('.exo-reponse')!;
      const mots = [...item.querySelectorAll<HTMLButtonElement>('.exo-mot')];
      const options = [...item.querySelectorAll<HTMLButtonElement>('.exo-option')];
      const blanc = item.querySelector<HTMLElement>('.exo-blanc');
      const blancVide = blanc?.innerHTML ?? '';
      const formulaire = item.querySelector<HTMLFormElement>('form.exo-ecrire');
      const champ = item.querySelector<HTMLInputElement>('.exo-champ');
      const controles = [...mots, ...options, ...item.querySelectorAll<HTMLButtonElement>('form.exo-ecrire button')];

      // Le message remplace le précédent : la zone `aria-live` l'annonce, même s'il est identique.
      const annoncer = (modele: 'juste' | 'faux' | null) => {
        retour.replaceChildren();
        if (!modele) return;
        const gabarit = item.querySelector<HTMLTemplateElement>(`template.exo-modele-${modele}`);
        if (gabarit) retour.append(gabarit.content.cloneNode(true));
      };

      const verrouiller = (oui: boolean) => {
        for (const c of controles) {
          if (oui) c.setAttribute('aria-disabled', 'true');
          else c.removeAttribute('aria-disabled');
        }
        if (champ) champ.readOnly = oui;
        item.classList.toggle('exo-fini', oui);
      };

      const apres = (resultat: Resultat | undefined, valeur?: string) => {
        if (resultat === undefined) return;
        annoncer(resultat === 'avance' ? null : resultat);
        if (resultat === 'juste') {
          verrouiller(true);
          if (blanc && valeur !== undefined) {
            blanc.textContent = valeur;
            blanc.classList.add('exo-blanc-rempli');
          }
        }
        voir.hidden = !etat.voirReponse;
      };

      for (const mot of mots)
        mot.addEventListener('click', () => {
          const resultat = etat.repondre(Number(mot.dataset.rang));
          if (resultat === 'juste' || resultat === 'avance') mot.setAttribute('aria-pressed', 'true');
          apres(resultat);
        });

      for (const option of options)
        option.addEventListener('click', () => {
          const valeur = option.dataset.valeur ?? '';
          const resultat = etat.repondre(valeur);
          if (resultat === 'juste') option.setAttribute('aria-pressed', 'true');
          apres(resultat, valeur);
        });

      formulaire?.addEventListener('submit', (e) => {
        e.preventDefault();
        apres(etat.repondre(champ?.value ?? ''));
      });

      voir.addEventListener('click', () => {
        etat.montrerReponse();
        voir.hidden = true;
        reponse.hidden = false;
        verrouiller(true);
        reponse.tabIndex = -1;
        reponse.focus();
      });

      const ecouter = item.querySelector<HTMLButtonElement>('.exo-ecouter');
      if (ecouter && synthese && item.dataset.ecoute) {
        ecouter.hidden = false;
        ecouter.addEventListener('click', () => {
          synthese.cancel();
          const paroles = new SpeechSynthesisUtterance(item.dataset.ecoute);
          paroles.lang = langue;
          paroles.rate = lireReglages().vitesse;
          synthese.speak(paroles);
        });
      }

      remises.push(() => {
        etat.recommencer();
        annoncer(null);
        verrouiller(false);
        for (const b of [...mots, ...options]) b.setAttribute('aria-pressed', 'false');
        if (champ) champ.value = '';
        if (blanc) {
          blanc.innerHTML = blancVide;
          blanc.classList.remove('exo-blanc-rempli');
        }
        voir.hidden = true;
        reponse.hidden = true;
      });
    }

    bloc.querySelector<HTMLButtonElement>('.exo-recommencer')?.addEventListener('click', () => {
      synthese?.cancel();
      for (const remettre of remises) remettre();
    });
    const volet = bloc.closest('details');
    if (volet) volet.hidden = false;
  }
}
