import type { Langue } from '../../libelles.ts';
import { avancerMur, murAuDepart, murExact, nombreDeMaille, type Theta } from '../calculs.ts';
import { choix, nombre, type Definition, type Reglage, type Resultat, type Valeurs } from '../types.ts';

const DUREE = 6 * 3600;
const SCHEMAS: Theta[] = [0, 1, 0.5];
const reglagesMur = (schema: number, dt: number): Record<string, Reglage> => ({
  schema: {
    nom: { fr: 'Schéma', en: 'Scheme' },
    choix: [
      { valeur: 0, nom: { fr: 'explicite', en: 'explicit' } },
      { valeur: 1, nom: { fr: 'Euler implicite', en: 'implicit Euler' } },
      { valeur: 2, nom: { fr: 'Crank-Nicolson', en: 'Crank–Nicolson' } },
    ],
    defaut: schema,
  },
  cases: {
    nom: { fr: 'Largeur d’une case', en: 'Cell width' },
    choix: [
      { valeur: 10, nom: { fr: '2 cm', en: '2 cm' } },
      { valeur: 20, nom: { fr: '1 cm', en: '1 cm' } },
    ],
    defaut: 20,
  },
  dt: { nom: { fr: 'Pas de temps', en: 'Time step' }, choix: choix([60, 65, 240, 600, 3600], 's'), defaut: dt },
});

function mur(v: Valeurs, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { cases, dt } = v as { cases: number; dt: number };
  const theta = SCHEMAS[v['schema']!]!;
  const r = nombreDeMaille(cases, dt);
  const pas = Math.round(DUREE / dt);
  const saut = Math.max(1, Math.ceil(pas / 72));
  const etats = [{ n: 0, T: murAuDepart(cases) }];
  let T = etats[0]!.T;
  // « Impossible » : hors de l’intervalle entre dehors et dedans, au-delà de l’arrondi.
  let pire = 0;
  let premier: number | undefined;
  for (let n = 1; n <= pas; n++) {
    T = avancerMur(T, r, theta);
    const depassement = Math.max(5 - Math.min(...T), Math.max(...T) - 20);
    if (depassement > 0.5 && premier === undefined) premier = n * dt;
    pire = Math.max(pire, depassement);
    if (n % saut === 0 || n === pas) etats.push({ n, T });
  }
  const final = etats[etats.length - 1]!;
  const ecart = Math.max(...final.T.map((t, i) => Math.abs(t - murExact((0.2 * i) / cases, final.n * dt))));
  const heures = (s: number) => {
    const m = Math.round(s / 60);
    return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
  };
  const explose = ecart > 20;
  const lireR = nombre(r, langue, 2);
  const bilan = explose
    ? fr
      ? `r = ${lireR}. Le calcul explose : des valeurs à plus de 0,5 °C hors des bornes apparaissent à ${heures(premier!)}.`
      : `r = ${lireR}. The calculation blows up: values more than 0.5 °C out of bounds appear at ${heures(premier!)}.`
    : premier !== undefined
      ? fr
        ? `r = ${lireR}. Des valeurs impossibles, jusqu’à ${nombre(pire, langue)} °C hors des bornes. À la fin, écart de ${nombre(ecart, langue, 3)} °C avec la solution exacte.`
        : `r = ${lireR}. Impossible values, up to ${nombre(pire, langue)} °C out of bounds. At the end, ${nombre(ecart, langue, 3)} °C away from the exact solution.`
      : fr
        ? `r = ${lireR}. Aucune valeur impossible. À la fin, écart de ${nombre(ecart, langue, 3)} °C avec la solution exacte.`
        : `r = ${lireR}. No impossible value. At the end, ${nombre(ecart, langue, 3)} °C away from the exact solution.`;
  return {
    images: etats.length,
    dessin: (i) => {
      const { n, T: profil } = etats[i]!;
      const exacte = Array.from({ length: 51 }, (_, k) => {
        const x = (0.2 * k) / 50;
        return { x: 100 * x, y: n === 0 ? (k === 0 ? 5 : 20) : murExact(x, n * dt) };
      });
      return {
        x: { min: 0, max: 20, pas: 5, nom: fr ? 'profondeur (cm)' : 'depth (cm)' },
        y: { min: -5, max: 30, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
        series: [
          { nom: fr ? 'solution exacte' : 'exact solution', genre: 'reference', points: exacte },
          { nom: fr ? 'calcul' : 'calculation', genre: 'calcul', points: profil.map((t, k) => ({ x: (20 * k) / cases, y: t })) },
        ],
      };
    },
    instant: (i) => {
      const { n, T: profil } = etats[i]!;
      const milieu = profil[cases / 2]!;
      const lue = Math.abs(milieu) > 1000 ? (fr ? 'plus de 1 000 °C d’écart' : 'more than 1,000 °C off') : `${nombre(milieu, langue)} °C`;
      return fr ? `Après ${heures(n * dt)}, pas ${n}. Au milieu du mur : ${lue}.` : `After ${heures(n * dt)}, step ${n}. Middle of the wall: ${lue}.`;
    },
    bilan,
  };
}

const definitions: Record<string, Definition> = {
  'mur-stabilite': {
    titre: { fr: 'Dépasse la limite', en: 'Go past the limit' },
    reglages: reglagesMur(0, 60),
    prediction: {
      question: {
        fr: 'Schéma explicite, cases de 1 cm. Le pas de 60 s marche bien. Que donne un pas de 65 s pendant 6 h ?',
        en: 'Explicit scheme, 1 cm cells. A 60 s step works well. What does a 65 s step give over 6 h?',
      },
      choix: [
        { fr: 'Presque la même courbe', en: 'Almost the same curve' },
        { fr: 'Des dents de scie visibles dès les premiers pas', en: 'Visible sawteeth from the first steps' },
        { fr: 'Une courbe presque normale, puis des dents de scie géantes', en: 'An almost normal curve, then giant sawteeth' },
      ],
      bonne: 2,
      essai: { schema: 0, cases: 20, dt: 65 },
      consigne: { fr: 'Vérifie : règle le pas sur 65 s, puis lance la lecture.', en: 'Check it: set the step to 65 s, then press play.' },
      explication: {
        fr: 'Le défaut est là dès le début, mais petit. Il grandit d’environ 7 % à chaque pas : les dents deviennent nettes vers trois quarts d’heure simulés.',
        en: 'The defect is there from the start, but small. It grows by about 7% at every step: the sawteeth become clear after about 45 simulated minutes.',
      },
    },
    calculer: mur,
  },
  'mur-implicite': {
    titre: { fr: 'Compare les trois schémas', en: 'Compare the three schemes' },
    reglages: reglagesMur(1, 3600),
    prediction: {
      question: {
        fr: 'Pas de 1 h, 58 fois la limite du schéma explicite. Euler implicite reste lisse. Et Crank-Nicolson ?',
        en: '1 h step, 58 times the explicit limit. Implicit Euler stays smooth. What about Crank–Nicolson?',
      },
      choix: [
        { fr: 'Il explose', en: 'It blows up' },
        { fr: 'Il oscille sans exploser', en: 'It oscillates without blowing up' },
        { fr: 'Il reste lisse lui aussi', en: 'It stays smooth too' },
      ],
      bonne: 1,
      essai: { schema: 2, cases: 20, dt: 3600 },
      consigne: { fr: 'Vérifie : choisis Crank-Nicolson, puis lance la lecture.', en: 'Check it: choose Crank–Nicolson, then press play.' },
      explication: {
        fr: 'Près de la face froide, il annonce −3 °C alors que dehors il fait 5 °C. Il est stable, donc rien n’explose. Mais il amortit très mal les dents de scie quand le pas est grand.',
        en: 'Near the cold face, it gives −3 °C although it is 5 °C outside. It is stable, so nothing blows up. But it damps sawteeth very poorly when the step is large.',
      },
    },
    calculer: mur,
  },
};
export default definitions;
