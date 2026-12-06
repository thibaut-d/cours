// Langue choisie avec le sélecteur : retenue dans localStorage (clé `cours-langue`, valeurs `fr` ou `en`).
// Elle ne change jamais la langue d'une adresse et ne redirige pas : elle oriente seulement les liens vers
// l'accueil et fait apparaître, sur un accueil, le lien vers l'accueil de l'autre langue.
import { lien } from '../lib/lien';
import type { Langue } from '../lib/libelles';

export const CLE_LANGUE = 'cours-langue';

type Lecture = Pick<Storage, 'getItem'>;
type Ecriture = Pick<Storage, 'setItem'>;

/** Accueil d'une langue, avec le préfixe des cours (`/cours/` ou `/cours/en/`). */
export function accueil(langue: Langue): string {
  return lien(langue === 'en' ? 'en/' : '');
}

/** Accueil de la langue choisie, suivi de la fin d'adresse à garder (`?matiere=…`). */
export function adresseAccueil(choix: Langue, suffixe: string): string {
  return accueil(choix) + suffixe;
}

/** Langue retenue, ou `null` (rien de retenu, stockage absent ou bloqué, valeur inconnue). */
export function lireChoix(stockage?: Lecture): Langue | null {
  try {
    const valeur = (stockage ?? localStorage).getItem(CLE_LANGUE);
    return valeur === 'fr' || valeur === 'en' ? valeur : null;
  } catch {
    return null;
  }
}

export function retenir(langue: Langue, stockage?: Ecriture): void {
  try {
    (stockage ?? localStorage).setItem(CLE_LANGUE, langue);
  } catch {
    /* stockage bloqué : le lien mène quand même à l'autre langue */
  }
}

/** Quand le choix diffère de la langue de la page : liens « accueil » vers la langue choisie, lien « autre version » visible. */
export function ajusterLiensAccueil(choix: Langue | null, langueDePage: Langue, racine: ParentNode = document): void {
  if (!choix || choix === langueDePage) return;
  for (const a of racine.querySelectorAll<HTMLAnchorElement>('a[data-lien-accueil]')) {
    a.href = adresseAccueil(choix, a.dataset.lienAccueil ?? '');
  }
  for (const el of racine.querySelectorAll<HTMLElement>('[data-version-autre]')) el.hidden = false;
}

/** Branche le sélecteur (le clic retient le choix avant la navigation) et ajuste les liens de la page. */
export function activerLangue(): void {
  const langueDePage: Langue = document.documentElement.lang === 'en' ? 'en' : 'fr';
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-choix-langue]')) {
    a.addEventListener('click', () => retenir(a.dataset.choixLangue === 'en' ? 'en' : 'fr'));
  }
  ajusterLiensAccueil(lireChoix(), langueDePage);
}
