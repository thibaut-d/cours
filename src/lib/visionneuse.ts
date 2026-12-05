// Logique pure de la visionneuse d'images de la fiche et de l'invite de rotation du diaporama : lue par les
// scripts du navigateur (src/scripts/visionneuse.ts, diaporama.ts) et par les tests unitaires, sans DOM.

/** Champs d'un clic utiles pour décider qui le traite. */
export interface Clic {
  button: number;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/**
 * Un clic gauche sans touche ouvre la visionneuse ; avec Ctrl, Cmd, Maj, Alt ou un autre bouton, le
 * navigateur garde le comportement du lien (image dans un nouvel onglet, enregistrement).
 */
export function clicSimple(e: Clic): boolean {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}

/** Stockage minimal (sessionStorage dans le navigateur). */
export interface Stockage {
  getItem(cle: string): string | null;
  setItem(cle: string, valeur: string): void;
}

/** Clé de session : l'invite fermée ne revient pas d'une diapositive ou d'un diaporama à l'autre. */
export const CLE_INVITE_ROTATION = 'cours-invite-rotation-masquee';

/** Vrai si le lecteur a fermé l'invite pendant cette session ; faux si le stockage manque ou est refusé. */
export function inviteRotationMasquee(stockage: Stockage | undefined): boolean {
  try {
    return stockage?.getItem(CLE_INVITE_ROTATION) === '1';
  } catch {
    return false;
  }
}

/** Retient la fermeture pour la session ; sans stockage, l'invite reste fermée jusqu'au rechargement. */
export function masquerInviteRotation(stockage: Stockage | undefined): void {
  try {
    stockage?.setItem(CLE_INVITE_ROTATION, '1');
  } catch {
    // Navigation privée ou stockage refusé : rien à retenir.
  }
}
