import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Température exacte (°C) à l’heure t : la pièce du simulateur perd 1 °C par heure. */
export const vraie = (t: number) => 20 - t;
/** `n` relevés de 0 à 10 h, tous exacts, sauf celui de l’heure `place`, décalé de `ecart`. */
export function relever(n: number, place: number, ecart: number) {
  const t = Array.from({ length: n }, (_, i) => (10 * i) / (n - 1));
  const k = Math.round((place * (n - 1)) / 10);
  return { t, y: t.map((x, i) => vraie(x) + (i === k ? ecart : 0)), k };
}
/** Droite a + b · x des moindres carrés, et ses résidus (mesure moins prédiction). */
export function ajuster(x: number[], y: number[]) {
  const moyenne = (v: number[]) => v.reduce((s, w) => s + w, 0) / v.length;
  const [mx, my] = [moyenne(x), moyenne(y)];
  const b = x.reduce((s, v, i) => s + (v - mx) * (y[i]! - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0);
  const a = my - b * mx;
  return { a, b, r: y.map((v, i) => v - a - b * x[i]!) };
}
/** Pente, résidu du relevé faux, et plus grand résidu (en taille) parmi les bons relevés. */
export function mesurer(n: number, place: number, ecart: number) {
  const { t, y, k } = relever(n, place, ecart);
  const { a, b, r } = ajuster(t, y);
  return { a, b, faux: r[k]!, bons: Math.max(...r.map((v, i) => (i === k ? 0 : Math.abs(v)))) };
}

function calculer(n: number, place: number, ecart: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { t, y } = relever(n, place, ecart);
  const { a, b, faux, bons } = mesurer(n, place, ecart);
  const c = (v: number, k = 1) => nombre(v, langue, k);
  // Au milieu (5 h), la pente ne change pas : toute la droite descend de −écart / n.
  const effet = place === 5
    ? fr
      ? `La droite perd toujours 1,00 °C par heure, mais elle est descendue de ${c(-ecart / n, 2)} °C.`
      : `The line still loses 1.00 °C per hour, but it has moved down by ${c(-ecart / n, 2)} °C.`
    : fr
      ? `La droite perd ${c(-b, 2)} °C par heure, au lieu de 1,00.`
      : `The line loses ${c(-b, 2)} °C per hour, instead of 1.00.`;
  const bout = (f: (x: number) => number) => [0, 10].map((x) => ({ x, y: f(x) }));
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 10, pas: 1, nom: fr ? 'temps t (h)' : 'time t (h)' },
      y: { min: 0, max: 25, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'vraie température' : 'true temperature', genre: 'reference', points: bout(vraie) },
        { nom: fr ? 'droite des moindres carrés' : 'least squares line', genre: 'second', points: bout((x) => a + b * x) },
        { nom: fr ? 'relevés' : 'readings', genre: 'points', points: t.map((x, i) => ({ x, y: y[i]! })) },
        ...(ecart ? [{ nom: fr ? 'la faute' : 'the mistake', genre: 'fleches' as const, points: [{ x: place, y: vraie(place) }, { x: place, y: vraie(place) + ecart }] }] : []),
      ],
    }),
    instant: () =>
      ecart
        ? fr
          ? `${n} relevés de 0 à 10 h. Celui de ${place} h est faux : ${c(ecart, 0)} °C.`
          : `${n} readings from 0 to 10 h. The one at ${place} h is wrong by ${c(ecart, 0)} °C.`
        : fr
          ? `${n} relevés de 0 à 10 h, tous justes.`
          : `${n} readings from 0 to 10 h, all correct.`,
    bilan: ecart
      ? fr
        ? `${effet} Résidu du relevé faux : ${c(faux)} °C. Plus grand résidu, en taille, parmi les bons relevés : ${c(bons, 2)} °C.`
        : `${effet} Residual of the wrong reading: ${c(faux)} °C. Largest residual, in size, among the correct readings: ${c(bons, 2)} °C.`
      : fr
        ? 'La droite perd 1,00 °C par heure et passe par tous les relevés : tous les résidus sont nuls.'
        : 'The line loses 1.00 °C per hour and goes through every reading: all the residuals are zero.',
  };
}

const definitions: Record<string, Definition> = {
  'releve-faux': {
    titre: { fr: 'Déplace le relevé faux', en: 'Move the wrong reading' },
    reglages: {
      place: { nom: { fr: 'Heure du relevé faux', en: 'Time of the wrong reading' }, choix: choix([0, 5, 8, 10], 'h'), defaut: 5 },
      ecart: { nom: { fr: 'Taille de la faute', en: 'Size of the mistake' }, choix: choix([0, -3, -6], '°C'), defaut: -6 },
      nombre: { nom: { fr: 'Nombre de relevés', en: 'Number of readings' }, choix: choix([11, 101], ''), defaut: 11 },
    },
    prediction: {
      question: {
        fr: 'Le relevé de 5 h est faux de −6 °C. Son résidu vaut −5,5 °C : on le repère bien. Et si la même faute touchait le relevé de 10 h, le dernier ? Que deviendrait son résidu ?',
        en: 'The reading at 5 h is wrong by −6 °C. Its residual is −5.5 °C: it is easy to spot. What if the same mistake hit the last reading, at 10 h? What would happen to its residual?',
      },
      choix: [
        { fr: 'Il serait plus grand, en taille', en: 'It would be larger in size' },
        { fr: 'Il ne changerait pas : la faute est la même', en: 'It would not change: the mistake is the same' },
        { fr: 'Il serait plus petit, en taille', en: 'It would be smaller in size' },
      ],
      bonne: 2,
      essai: { place: 10, ecart: -6, nombre: 11 },
      consigne: { fr: 'Vérifie : garde 11 relevés et −6 °C, et mets la faute à 10 h.', en: 'Check it: keep 11 readings and −6 °C, and put the mistake at 10 h.' },
      explication: {
        fr: 'Au bout, la droite se penche vers le relevé faux : elle perd 1,27 °C par heure au lieu de 1,00. Le résidu passe de −5,5 à −4,1 °C. La faute fait plus de dégâts, et elle se voit moins. Essaie aussi 101 relevés.',
        en: 'At the end, the line tilts towards the wrong reading: it loses 1.27 °C per hour instead of 1.00. The residual goes from −5.5 to −4.1 °C. The mistake does more damage, and it shows less. Try 101 readings too.',
      },
    },
    calculer: (v, langue) => calculer(v['nombre']!, v['place']!, v['ecart']!, langue),
  },
};
export default definitions;
