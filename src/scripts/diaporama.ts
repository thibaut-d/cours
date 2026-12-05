// Diaporama d'une leçon : une diapositive de 1280 × 720 à la fois, mise à l'échelle de la fenêtre (bandes
// neutres autour), navigation au clavier et par boutons, numéro dans l'adresse (`#n`) pour qu'un
// rechargement revienne à la même diapositive. Sans JavaScript, les diapositives restent empilées.
import { HAUTEUR, LARGEUR } from '../lecon/diapositives';
import { messageAller, numeroDuMessage } from './canal';
import { inviteRotationMasquee, masquerInviteRotation } from '../lib/visionneuse';

export type Action = 'suivante' | 'precedente' | 'debut' | 'fin' | 'fiche' | 'presentateur';

// Les télécommandes de présentation envoient PageDown / PageUp.
const TOUCHES: Record<string, Action> = {
  ArrowRight: 'suivante',
  ArrowDown: 'suivante',
  ' ': 'suivante',
  PageDown: 'suivante',
  ArrowLeft: 'precedente',
  ArrowUp: 'precedente',
  PageUp: 'precedente',
  Home: 'debut',
  End: 'fin',
  Escape: 'fiche',
  p: 'presentateur',
  P: 'presentateur',
};

export function actionDeTouche(touche: string): Action | undefined {
  return TOUCHES[touche];
}

export function borner(numero: number, total: number): number {
  return Math.min(Math.max(numero, 1), Math.max(total, 1));
}

/** Numéro de diapositive lu dans l'adresse (`#3`) ; 1 si absent ou illisible. */
export function numeroDepuisAdresse(hash: string, total: number): number {
  const texte = hash.replace(/^#/, '');
  if (!/^\d+$/.test(texte)) return 1;
  return borner(Number(texte), total);
}

/** Facteur d'échelle pour que la diapositive tienne entière dans la fenêtre. */
export function echelle(largeurFenetre: number, hauteurFenetre: number): number {
  return Math.min(largeurFenetre / LARGEUR, hauteurFenetre / HAUTEUR);
}

export function activerDiaporama(racine: HTMLElement | null = document.querySelector<HTMLElement>('.diaporama')): void {
  if (!racine) return;
  const diapositives = [...racine.querySelectorAll<HTMLElement>('section.diapositive')];
  const total = diapositives.length;
  if (total === 0) return;
  const etat = racine.querySelector<HTMLElement>('.etat-diaporama');
  let courante = 0;
  // Synchronisation avec la vue présentateur (dans les deux sens), s'il y en a une d'ouverte.
  const canal = typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(racine.dataset['canal'] ?? '');

  const aller = (numero: number, diffuser = true) => {
    const n = borner(numero, total);
    diapositives.forEach((d, i) => d.classList.toggle('courante', i === n - 1));
    if (n !== courante) {
      courante = n;
      if (etat) etat.textContent = `${n} / ${total}`;
      if (location.hash !== `#${n}`) history.replaceState(null, '', `#${n}`);
      if (diffuser) canal?.postMessage(messageAller(n));
    }
  };

  // `?imprimer` : l'aide du PDF s'affiche avant la mise à l'échelle, qui lui laisse sa bande en haut.
  const aide = racine.querySelector<HTMLElement>('.aide-impression');
  if (aide && demandeImpression(location.search)) aide.hidden = false;

  // La diapositive occupe la fenêtre, moins la bande de l'aide quand elle est affichée : jamais recouverte.
  const ajuster = () => {
    const reserve = aide && !aide.hidden ? Math.ceil(aide.getBoundingClientRect().bottom) + 16 : 0;
    racine.style.setProperty('--reserve', `${reserve}px`);
    racine.style.setProperty('--echelle', String(echelle(innerWidth, innerHeight - reserve)));
  };

  const agir = (action: Action) => {
    if (action === 'suivante') aller(courante + 1);
    else if (action === 'precedente') aller(courante - 1);
    else if (action === 'debut') aller(1);
    else if (action === 'fin') aller(total);
    else if (action === 'presentateur') ouvrirPresentateur();
    else if (racine.dataset['fiche']) location.href = racine.dataset['fiche'];
  };

  // Fenêtre nommée : la rouvrir ne la duplique pas. Elle démarre sur la diapositive courante.
  const ouvrirPresentateur = () => {
    const adresse = racine.dataset['presentateur'];
    if (adresse) window.open(`${adresse}#${courante}`, `presentateur-${racine.dataset['canal'] ?? ''}`);
  };

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
    // Espace sur un bouton ou un lien : c'est lui qu'on active, pas la diapositive suivante.
    if (e.key === ' ' && (e.target as Element | null)?.closest?.('a, button')) return;
    const action = actionDeTouche(e.key);
    if (!action) return;
    e.preventDefault();
    agir(action);
  });
  racine.querySelector('.diapo-precedente')?.addEventListener('click', () => agir('precedente'));
  racine.querySelector('.diapo-suivante')?.addEventListener('click', () => agir('suivante'));
  racine.querySelector('.diapo-presentateur')?.addEventListener('click', () => agir('presentateur'));
  canal?.addEventListener('message', (e) => {
    const n = numeroDuMessage(e.data, total);
    if (n !== undefined) aller(n, false);
  });
  addEventListener('hashchange', () => aller(numeroDepuisAdresse(location.hash, total)));
  addEventListener('resize', ajuster);
  // La hauteur de l'aide change sans que la fenêtre bouge : police Luciole chargée après la première mesure
  // (texte plus large, une ligne de plus sur un téléphone en paysage). On remesure à chaque changement.
  if (aide && !aide.hidden && typeof ResizeObserver !== 'undefined') new ResizeObserver(ajuster).observe(aide);

  // Invite « tournez le téléphone » (portrait étroit, diaporama.css) : fermée, elle ne revient pas de la session.
  const invite = racine.querySelector<HTMLElement>('.invite-rotation');
  if (invite) {
    const stockage = sessionOuRien();
    if (inviteRotationMasquee(stockage)) invite.hidden = true;
    invite.querySelector('.invite-rotation-fermer')?.addEventListener('click', () => {
      invite.hidden = true;
      masquerInviteRotation(stockage);
    });
  }

  ajuster();
  aller(numeroDepuisAdresse(location.hash, total), false);
  document.documentElement.classList.add('diaporama-actif');
  racine.classList.add('actif');
  if (demandeImpression(location.search)) {
    // Après l'impression (enregistrée ou annulée), l'aide n'a plus d'objet : la diapositive reprend toute la
    // fenêtre, comme un diaporama ordinaire.
    addEventListener(
      'afterprint',
      () => {
        if (aide) aide.hidden = true;
        ajuster();
      },
      { once: true },
    );
    void imprimer(racine);
  }
}

/** `?imprimer` (bouton PDF de la fiche) : la page lance elle-même l'impression. */
export function demandeImpression(recherche: string): boolean {
  return new URLSearchParams(recherche).has('imprimer');
}

/**
 * L'aide (« Enregistrer au format PDF », cachée à l'impression) est déjà affichée : remplace chaque image par
 * sa copie JPEG (`data-impression`, voir ImageCarte), charge toutes les images — celles des diapositives
 * cachées sont en chargement paresseux — et attend les polices, puis ouvre l'impression une fois.
 */
async function imprimer(racine: HTMLElement): Promise<void> {
  const images = [...racine.querySelectorAll('img')];
  for (const img of images) {
    img.loading = 'eager';
    // Chromium recopie un JPEG tel quel dans le PDF mais y stocke un WebP décompressé (8 à 9 fois plus lourd).
    const jpeg = img.dataset['impression'];
    if (jpeg) {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.src = jpeg;
    }
  }
  await Promise.all(
    images.map((img) =>
      img.complete
        ? null
        : new Promise((fin) => {
            img.addEventListener('load', fin, { once: true });
            img.addEventListener('error', fin, { once: true });
          }),
    ),
  );
  await document.fonts.ready;
  window.print();
}

/** sessionStorage, ou rien s'il est refusé (certains navigateurs lèvent une erreur rien qu'à y accéder). */
function sessionOuRien(): Storage | undefined {
  try {
    return sessionStorage;
  } catch {
    return undefined;
  }
}
