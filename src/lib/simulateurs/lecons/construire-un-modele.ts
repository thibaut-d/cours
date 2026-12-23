import type { Langue } from '../../libelles.ts';
import { nombre, type Bilingue, type Definition, type Reglage, type Resultat } from '../types.ts';

const [DEHORS, DEPART, LIMITE, DUREE] = [5, 20, 8, 10]; // °C, °C, °C, h
const [C_AIR, C_MURS, LIEN] = [1e5, 1.34e6, 200]; // J/K, J/K, W/K : la pièce coupée en deux parties

/** Hypothèses retirées : murs en retard sur l’air, froid qui descend jusqu’à `fin` (°C) à 8 h, pertes G (W/K). */
export type Cas = { murs: boolean; fin: number; G: number };
export const REFERENCE: Cas = { murs: false, fin: DEHORS, G: 40 };
export const dehorsA = (h: number, fin: number) => DEHORS + ((fin - DEHORS) * h) / DUREE;

/** Températures [air, murs] (°C) à chaque instant `k × pasH`, par la méthode de Runge-Kutta d’ordre 4, pas de 30 s. */
export function nuit({ murs, fin, G }: Cas, n: number, pasH: number): [number, number][] {
  const pente = (h: number, a: number, m: number): [number, number] => {
    const perte = G * (a - dehorsA(h, fin));
    if (!murs) return [-perte / (C_AIR + C_MURS), -perte / (C_AIR + C_MURS)];
    const q = LIEN * (m - a);
    return [(q - perte) / C_AIR, -q / C_MURS];
  };
  const sous = Math.round((pasH * 3600) / 30);
  const dt = (pasH * 3600) / sous;
  let [a, m] = [DEPART, DEPART];
  const sortie: [number, number][] = [[a, m]];
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < sous; j++) {
      const h = k * pasH + (j * dt) / 3600;
      const d = dt / 3600;
      const [a1, m1] = pente(h, a, m);
      const [a2, m2] = pente(h + d / 2, a + (a1 * dt) / 2, m + (m1 * dt) / 2);
      const [a3, m3] = pente(h + d / 2, a + (a2 * dt) / 2, m + (m2 * dt) / 2);
      const [a4, m4] = pente(h + d, a + a3 * dt, m + m3 * dt);
      a += ((a1 + 2 * a2 + 2 * a3 + a4) * dt) / 6;
      m += ((m1 + 2 * m2 + 2 * m3 + m4) * dt) / 6;
    }
    sortie.push([a, m]);
  }
  return sortie;
}

/** Une seule température, dehors constant : écart avec l’équilibre (°C) divisé par e à chaque `tau` (h). */
export const exacte = (h: number, equilibre = DEHORS, tau = 10, depart = DEPART) => equilibre + (depart - equilibre) * Math.exp(-h / tau);

function comparer(cas: Cas, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = 40;
  const pas = DUREE / n;
  const n1 = (v: number, c = 2) => nombre(v, langue, c);
  const T = nuit(cas, n, pas).map(([a]) => a);
  const ref = nuit(REFERENCE, n, pas).map(([a]) => a);
  const points = (v: number[]) => v.map((y, k) => ({ x: k * pas, y }));
  const fin = T[n]!;
  const effet = fin - ref[n]!;
  const signe = effet > 0.005 ? '+' : '';
  return {
    images: n + 1,
    dessin: (i) => ({
      x: { min: 0, max: 10, pas: 2, nom: fr ? 'heures après 22 h' : 'hours after 10 pm' },
      y: { min: 0, max: 20, pas: 4, nom: fr ? 'température de l’air (°C)' : 'air temperature (°C)' },
      series: [
        { nom: fr ? 'limite de la plante : 8 °C' : 'limit for the plant: 8 °C', genre: 'reference', points: [{ x: 0, y: LIMITE }, { x: 10, y: LIMITE }] },
        { nom: fr ? 'les trois hypothèses gardées' : 'all three assumptions kept', genre: 'second', points: points(ref) },
        { nom: fr ? 'ton modèle' : 'your model', genre: 'calcul', points: points(T).slice(0, i + 1) },
      ],
    }),
    instant: (i) => (fr
      ? `Après ${n1(i * pas)} h : air à ${n1(T[i]!)} °C, dehors ${n1(dehorsA(i * pas, cas.fin), 1)} °C.`
      : `After ${n1(i * pas)} h: air at ${n1(T[i]!)} °C, outside ${n1(dehorsA(i * pas, cas.fin), 1)} °C.`),
    bilan: fr
      ? `À 8 h : ${n1(fin)} °C, ${fin < LIMITE ? 'sous' : 'au-dessus de'} 8 °C. Effet sur la réponse : ${signe}${n1(effet)} °C.`
      : `At 8 am: ${n1(fin)} °C, ${fin < LIMITE ? 'below' : 'above'} 8 °C. Effect on the answer: ${signe}${n1(effet)} °C.`,
  };
}

const hypothese = (nom: Bilingue, gardee: Bilingue, retiree: Bilingue): Reglage => ({
  nom,
  choix: [
    { valeur: 0, nom: { fr: `gardée : ${gardee.fr}`, en: `kept: ${gardee.en}` } },
    { valeur: 1, nom: { fr: `retirée : ${retiree.fr}`, en: `dropped: ${retiree.en}` } },
  ],
  defaut: 0,
});

const definitions: Record<string, Definition> = {
  'hypotheses-une-a-une': {
    titre: { fr: 'Retire une hypothèse', en: 'Drop an assumption' },
    reglages: {
      M: hypothese({ fr: 'Une seule température', en: 'A single temperature' }, { fr: 'air et murs ensemble', en: 'air and walls together' }, { fr: 'murs en retard', en: 'walls lag behind' }),
      D: hypothese({ fr: 'Dehors constant', en: 'Constant outside' }, { fr: '5 °C toute la nuit', en: '5 °C all night' }, { fr: 'de 5 à −4 °C', en: 'from 5 to −4 °C' }),
      V: hypothese({ fr: 'Pas de vent', en: 'No wind' }, { fr: 'pertes de 40 W/K', en: 'losses of 40 W/K' }, { fr: 'pertes de 60 W/K', en: 'losses of 60 W/K' }),
    },
    prediction: {
      question: {
        fr: 'Avec les trois hypothèses, il fait 10,52 °C à 8 h. Tu en retires une seule. Laquelle fait passer l’air sous 8 °C à 8 h ?',
        en: 'With all three assumptions, it is 10.52 °C at 8 am. You drop only one. Which one takes the air below 8 °C at 8 am?',
      },
      choix: [
        { fr: '« une seule température »', en: '“a single temperature”' },
        { fr: '« dehors constant »', en: '“constant outside”' },
        { fr: '« pas de vent »', en: '“no wind”' },
      ],
      bonne: 1,
      essai: { M: 0, D: 1, V: 0 },
      consigne: {
        fr: 'Vérifie : retire chaque hypothèse seule, en remettant les deux autres. Arrête-toi sur celle qui fait passer sous 8 °C.',
        en: 'Check it: drop each assumption on its own, putting the other two back. Stop at the one that takes the air below 8 °C.',
      },
      explication: {
        fr: '« Dehors constant » : sans elle, 7,21 °C. Sans « pas de vent », 8,35 °C : l’effet est grand, mais la réponse reste « au-dessus », de 0,35 °C seulement. Sans « une seule température », 10,44 °C : l’air chute vite au début, puis l’écart s’efface presque.',
        en: '“Constant outside”: without it, 7.21 °C. Without “no wind”, 8.35 °C: the effect is large, but the answer is still “above”, by only 0.35 °C. Without “a single temperature”, 10.44 °C: the air drops fast at first, then the gap almost closes.',
      },
    },
    calculer: (v, langue) => comparer({ murs: v['M'] === 1, fin: v['D'] === 1 ? -4 : 5, G: v['V'] === 1 ? 60 : 40 }, langue),
  },
};
export default definitions;
