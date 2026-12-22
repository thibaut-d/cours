// Ce que décrit un simulateur : réglages, prédiction demandée au lecteur, états à dessiner.
import type { Langue } from '../libelles.ts';
import type { Vue } from './dessin.ts';

export type Bilingue = Record<Langue, string>;
export type Valeurs = Record<string, number>;
export type Reglage = { nom: Bilingue; choix: { valeur: number; nom: Bilingue }[]; defaut: number };
export type Prediction = {
  question: Bilingue;
  choix: Bilingue[];
  bonne: number;
  /** Réglages à essayer pour vérifier ; la réponse s’affiche quand le lecteur y est, à la fin du calcul. */
  essai: Valeurs;
  consigne: Bilingue;
  explication: Bilingue;
};
/** Résultat d’un calcul complet : `images` instants, dessinés un par un. */
export type Resultat = {
  images: number;
  dessin: (i: number) => Vue;
  /** Où en est le calcul à l’instant `i`. */
  instant: (i: number) => string;
  bilan: string;
};
export type Definition = { titre: Bilingue; reglages: Record<string, Reglage>; prediction: Prediction; calculer: (v: Valeurs, langue: Langue) => Resultat };

/** Nombre écrit dans la langue, avec le vrai signe moins ; jamais « −0,0 ». */
export const nombre = (v: number, langue: Langue, chiffres = 1) =>
  v.toLocaleString(langue, { minimumFractionDigits: chiffres, maximumFractionDigits: chiffres, signDisplay: 'negative' }).replace('-', '−');
export const choix = (valeurs: number[], unite: string, chiffres = 0) =>
  valeurs.map((valeur) => {
    const texte = (l: Langue) => `${valeur.toLocaleString(l, { minimumFractionDigits: chiffres }).replace('-', '−')}${unite && ` ${unite}`}`;
    return { valeur, nom: { fr: texte('fr'), en: texte('en') } };
  });
