import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Une ligne par pesée, une colonne par colis : 1 + 2, 2 + 3, 1 − 3. */
export const A = [[1, 1, 0], [0, 1, 1], [1, 0, -1]];
export const DEPART = [5, 8, 7];
export const lectures = (x: number[]) => A.map((ligne) => ligne.reduce((s, a, j) => s + a * x[j]!, 0));

function pesees(x: number[], langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [avant, apres] = [lectures(DEPART), lectures(x)];
  const kg = (v: number) => `${nombre(v, langue, 0)} kg`;
  const modifies = x.filter((v, i) => v !== DEPART[i]).length;
  const changees = apres.filter((v, i) => v !== avant[i]).length;
  return {
    images: 1,
    dessin: () => ({
      entetes: fr ? ['Pesée', 'Départ', 'Maintenant'] : ['Weighing', 'Start', 'Now'],
      lignes: ['1 + 2', '2 + 3', '1 − 3'].map((n, i) => [n, kg(avant[i]!), kg(apres[i]!)]),
    }),
    instant: () =>
      fr
        ? `Colis : ${x.map(kg).join(', ')}. Lectures : ${apres.map(kg).join(', ')}.`
        : `Parcels: ${x.map(kg).join(', ')}. Readings: ${apres.map(kg).join(', ')}.`,
    bilan: fr ? `Colis modifiés : ${modifies}. Lectures changées : ${changees}.` : `Parcels changed: ${modifies}. Readings changed: ${changees}.`,
  };
}

/** Le vecteur b, de longueur 10, reste fixe ; la droite passe par 0 et tourne de `angle` degrés à partir de b. */
export const B = { x: 6, y: 8 };
export function projection(angle: number, decalage: number) {
  const a = Math.atan2(B.y, B.x) - (angle * Math.PI) / 180;
  const u = { x: Math.cos(a), y: Math.sin(a) };
  const pied = B.x * u.x + B.y * u.y;
  const t = pied + decalage;
  const p = { x: t * u.x, y: t * u.y };
  const e = { x: B.x - p.x, y: B.y - p.y };
  const erreur = Math.hypot(e.x, e.y);
  // Angle entre l’erreur et la droite, de 0 à 90° ; sans objet si l’erreur est nulle.
  const ouverture = erreur < 1e-9 ? undefined : (Math.acos(Math.min(1, Math.abs(e.x * u.x + e.y * u.y) / erreur)) * 180) / Math.PI;
  return { u, p, longueur: Math.abs(t), erreur, ouverture };
}

function droite(angle: number, decalage: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { u, p, longueur, erreur, ouverture } = projection(angle, decalage);
  const n = (v: number) => nombre(v, langue);
  const zero = { x: 0, y: 0 };
  return {
    images: 1,
    dessin: () => ({
      egal: true,
      x: { min: -4, max: 14, pas: 2, nom: 'x' },
      y: { min: -3, max: 9, pas: 3, nom: 'y' },
      series: [
        { nom: fr ? 'droite' : 'line', genre: 'reference', points: [{ x: -30 * u.x, y: -30 * u.y }, { x: 30 * u.x, y: 30 * u.y }] },
        { nom: 'b', genre: 'fleches', points: [zero, B] },
        { nom: fr ? 'erreur, de p à b' : 'error, from p to b', genre: 'calcul', points: [p, B] },
      ],
    }),
    instant: () =>
      fr
        ? `b a une longueur de ${n(10)}. Droite à ${angle}° de b. De 0 au point p : ${n(longueur)}.`
        : `b has a length of ${n(10)}. Line at ${angle}° from b. From 0 to the point p: ${n(longueur)}.`,
    bilan:
      ouverture === undefined
        ? fr ? `Longueur de l’erreur : ${n(0)}. b est sur la droite.` : `Length of the error: ${n(0)}. b is on the line.`
        : fr
          ? `Longueur de l’erreur : ${n(erreur)}. Angle entre l’erreur et la droite : ${nombre(ouverture, langue, 0)}°.`
          : `Length of the error: ${n(erreur)}. Angle between the error and the line: ${nombre(ouverture, langue, 0)}°.`,
  };
}

const definitions: Record<string, Definition> = {
  'trois-pesees': {
    titre: { fr: 'Change les colis, regarde les lectures', en: 'Change the parcels, watch the readings' },
    reglages: {
      x1: { nom: { fr: 'Colis 1', en: 'Parcel 1' }, choix: choix([4, 5, 6], 'kg'), defaut: 5 },
      x2: { nom: { fr: 'Colis 2', en: 'Parcel 2' }, choix: choix([7, 8, 9], 'kg'), defaut: 8 },
      x3: { nom: { fr: 'Colis 3', en: 'Parcel 3' }, choix: choix([6, 7, 8], 'kg'), defaut: 7 },
    },
    prediction: {
      question: {
        fr: 'On ajoute 1 kg au colis 1 et 1 kg au colis 3, et on retire 1 kg au colis 2. Combien de lectures changent ?',
        en: 'We add 1 kg to parcel 1 and 1 kg to parcel 3, and take 1 kg from parcel 2. How many readings change?',
      },
      choix: [{ fr: 'Les trois', en: 'All three' }, { fr: 'Une seule', en: 'Only one' }, { fr: 'Aucune', en: 'None' }],
      bonne: 2,
      essai: { x1: 6, x2: 7, x3: 8 },
      consigne: { fr: 'Vérifie : règle les colis sur 6, 7 et 8 kg.', en: 'Check it: set the parcels to 6, 7 and 8 kg.' },
      explication: {
        fr: 'Les 3 colis ont changé, et 0 lecture a bougé : les effets s’annulent à chaque pesée. Essaie 4, 9 et 6 kg : encore 0. Avec 6, 8 et 7 kg, 2 lectures changent.',
        en: 'All 3 parcels have changed, and 0 readings have moved: the effects cancel out in every weighing. Try 4, 9 and 6 kg: still 0. With 6, 8 and 7 kg, 2 readings change.',
      },
    },
    calculer: (v, langue) => pesees([v['x1']!, v['x2']!, v['x3']!], langue),
  },
  'droite-de-projection': {
    titre: { fr: 'Tourne la droite, mesure l’erreur', en: 'Turn the line, measure the error' },
    reglages: {
      angle: { nom: { fr: 'Angle entre b et la droite', en: 'Angle between b and the line' }, choix: choix([0, 30, 45, 60, 90], '').map((c) => ({ ...c, nom: { fr: `${c.nom.fr}°`, en: `${c.nom.en}°` } })), defaut: 0 },
      decalage: {
        nom: { fr: 'Point p de la droite', en: 'Point p on the line' },
        choix: [
          { valeur: 0, nom: { fr: 'le plus proche de b', en: 'closest to b' } },
          { valeur: -2, nom: { fr: '2 avant', en: '2 before it' } },
          { valeur: 2, nom: { fr: '2 après', en: '2 after it' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'b a une longueur de 10. La droite est à 30° de b. Son point p le plus proche de b est à 8,7 de l’origine. Quelle distance reste-t-il de p à b ?',
        en: 'b has a length of 10. The line is at 30° from b. Its point p closest to b is 8.7 from the origin. What distance is left from p to b?',
      },
      choix: [
        { fr: '1,3, car 10 − 8,7 = 1,3', en: '1.3, because 10 − 8.7 = 1.3' },
        { fr: '3,3, car 30° est un tiers de 90°', en: '3.3, because 30° is one third of 90°' },
        { fr: '5,0, la moitié de 10', en: '5.0, half of 10' },
      ],
      bonne: 2,
      essai: { angle: 30, decalage: 0 },
      consigne: { fr: 'Vérifie : règle l’angle sur 30° et garde le point le plus proche.', en: 'Check it: set the angle to 30° and keep the closest point.' },
      explication: {
        fr: 'Il reste 5,0. Les longueurs 8,7 et 5,0 ne s’ajoutent pas pour faire 10,0, car les deux morceaux sont à 90°. Déplace p de 2, avant ou après : l’erreur passe à 5,4 et l’angle n’est plus 90°.',
        en: 'The distance left is 5.0. The lengths 8.7 and 5.0 do not add up to 10.0, because the two pieces are at 90°. Move p by 2, before or after: the error becomes 5.4 and the angle is no longer 90°.',
      },
    },
    calculer: (v, langue) => droite(v['angle']!, v['decalage']!, langue),
  },
};
export default definitions;
