import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Bilingue, type Definition, type Resultat } from '../types.ts';
import { aireNormale, CAPTEUR, generateur, TAUX } from './hasard-et-lois.ts';

/** Une mesure du capteur, avant l’arrondi ; prend deux nombres au générateur. */
export const mesurer = (h: () => number) => CAPTEUR.mu + CAPTEUR.sigma * Math.sqrt(-2 * Math.log(1 - h())) * Math.cos(2 * Math.PI * h());
/** Probabilité que la moyenne de n attentes indépendantes soit au plus égale à x (loi gamma, n entier). */
export function repartitionAttentes(n: number, x: number): number {
  if (x <= 0) return 0;
  // Moins de n clients pendant n · x minutes : on additionne les barres de la loi de Poisson.
  const m = TAUX * n * x;
  let barre = Math.exp(-m);
  let reste = barre;
  for (let k = 1; k < n; k++) reste += barre *= m / k;
  return 1 - reste;
}

type Grandeur = {
  nom: Bilingue;
  axe: Bilingue;
  seules: Bilingue;
  unite: string;
  debut: number;
  largeur: number;
  barres: number;
  premiere: number;
  pasX: number;
  chiffres: number;
  tirer: (h: () => number) => number;
  part: (n: number, a: number, b: number) => number;
  moyenne: number;
  ecart: number;
};
export const GRANDEURS: Record<number, Grandeur> = {
  1: {
    nom: { fr: 'mesure du capteur, avant arrondi', en: 'sensor reading, before rounding' }, axe: { fr: 'moyenne (°C)', en: 'mean (°C)' }, seules: { fr: 'mesures', en: 'readings' }, unite: '°C',
    debut: 19.38, largeur: 0.04, barres: 31, premiere: 19.4, pasX: 0.2, chiffres: 2,
    tirer: mesurer, part: (n, a, b) => aireNormale(a, b, CAPTEUR.mu, CAPTEUR.sigma / Math.sqrt(n)), moyenne: CAPTEUR.mu, ecart: CAPTEUR.sigma,
  },
  2: {
    nom: { fr: 'attente entre deux clients', en: 'wait between two customers' }, axe: { fr: 'moyenne (min)', en: 'mean (min)' }, seules: { fr: 'attentes', en: 'waits' }, unite: 'min',
    debut: 0, largeur: 0.2, barres: 25, premiere: 0, pasX: 1, chiffres: 1,
    tirer: (h) => -Math.log(1 - h()) / TAUX, part: (n, a, b) => repartitionAttentes(n, b) - repartitionAttentes(n, a), moyenne: 1 / TAUX, ecart: 1 / TAUX,
  },
};
export const GRAINE = 2026;
export const MOYENNES = 2000;

/** 2 000 moyennes de n valeurs, triées, rangées en barres. */
export function moyennes(grandeur: number, n: number) {
  const g = GRANDEURS[grandeur]!;
  const h = generateur(GRAINE + 10 * grandeur + n);
  const liste = Array.from({ length: MOYENNES }, () => {
    let s = 0;
    for (let i = 0; i < n; i++) s += g.tirer(h);
    return s / n;
  });
  const comptes = Array.from({ length: g.barres }, () => 0);
  let dehors = 0;
  for (const x of liste) {
    const b = Math.floor((x - g.debut) / g.largeur);
    if (b >= 0 && b < g.barres) comptes[b]!++;
    else dehors++;
  }
  const moyenne = liste.reduce((a, b) => a + b, 0) / MOYENNES;
  const ecart = Math.sqrt(liste.reduce((a, b) => a + (b - moyenne) ** 2, 0) / MOYENNES);
  const parts = comptes.map((_, i) => g.part(n, g.debut + i * g.largeur, g.debut + (i + 1) * g.largeur));
  liste.sort((a, b) => a - b);
  // Entre ces deux valeurs : 95 % des moyennes tirées.
  return { comptes, dehors, moyenne, ecart, parts, bas: liste[MOYENNES * 0.025]!, haut: liste[MOYENNES * 0.975 - 1]! };
}

function cloche(grandeur: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const g = GRANDEURS[grandeur]!;
  const t = moyennes(grandeur, n);
  const contour: Point[] = [{ x: g.debut, y: 0 }];
  t.comptes.forEach((c, i) => {
    const [a, b, y] = [g.debut + i * g.largeur, g.debut + (i + 1) * g.largeur, (100 * c) / MOYENNES];
    contour.push({ x: a, y: 0 }, { x: a, y }, { x: b, y }, { x: b, y: 0 });
  });
  const v = (x: number, chiffres: number) => nombre(x, langue, chiffres);
  const haute = t.comptes.indexOf(Math.max(...t.comptes));
  const [a, b] = [v(g.debut + haute * g.largeur, g.chiffres), v(g.debut + (haute + 1) * g.largeur, g.chiffres)];
  const part = v((100 * t.comptes[haute]!) / MOYENNES, 1);
  const total = MOYENNES.toLocaleString(langue);
  const quoi = n === 1 ? `${total} ${g.seules[langue]}${fr ? ', sans moyenne' : ', not averaged'}` : fr ? `${total} moyennes, chacune de ${n} ${g.seules.fr}` : `${total} means, each of ${n} ${g.seules.en}`;
  const theorie = v(g.ecart / Math.sqrt(n), 3);
  return {
    images: 1,
    dessin: () => ({
      x: { min: g.debut, max: g.debut + g.barres * g.largeur, pas: g.pasX, nom: g.axe[langue], debut: g.premiere },
      y: { min: 0, max: 70, pas: 10, nom: fr ? 'part des moyennes (%)' : 'share of the means (%)' },
      series: [
        { nom: fr ? 'tirages' : 'draws', genre: 'aire', points: contour },
        { nom: fr ? 'théorie, pour chaque barre' : 'theory, for each bar', genre: 'points', points: t.parts.map((p, i) => ({ x: g.debut + (i + 0.5) * g.largeur, y: 100 * p })) },
      ],
    }),
    instant: () =>
      (fr
        ? `${quoi}. Barre la plus haute : de ${a} à ${b} ${g.unite}, ${part} %. 95 % des tirages sont entre ${v(t.bas, 2)} et ${v(t.haut, 2)} ${g.unite}.`
        : `${quoi}. Tallest bar: ${a} to ${b} ${g.unite}, ${part}%. 95% of the draws are between ${v(t.bas, 2)} and ${v(t.haut, 2)} ${g.unite}.`) +
      (t.dehors ? (fr ? ` Hors du graphique : ${t.dehors}.` : ` Off the graph: ${t.dehors}.`) : ''),
    bilan: fr
      ? `Écart type des tirages : ${v(t.ecart, 3)} ${g.unite} ; en théorie, ${theorie} ${g.unite}.`
      : `Standard deviation of the draws: ${v(t.ecart, 3)} ${g.unite}; in theory, ${theorie} ${g.unite}.`,
  };
}

/** Quantiles à 97,5 % de la loi de Student, pour n mesures (n − 1 degrés de liberté) ; comparés à SciPy. */
export const STUDENT: Record<number, number> = { 3: 4.303, 5: 2.776, 30: 2.045 };
/** Probabilité qu’une loi de Student à `d` degrés de liberté soit entre −q et q (Simpson, après x = √d · tan u). */
export function entreStudent(q: number, d: number): number {
  const aire = (fin: number) => {
    const m = 400;
    let s = 1 + Math.cos(fin) ** (d - 1);
    for (let i = 1; i < m; i++) s += Math.cos((i * fin) / m) ** (d - 1) * (i % 2 ? 4 : 2);
    return (s * fin) / m / 3;
  };
  return aire(Math.atan(q / Math.sqrt(d))) / aire(Math.PI / 2);
}
export const SERIES = 100;
/** Séries tirées en tout : le graphique montre les 100 premières, le bilan résume les 10 000. */
export const TOTAL = 10000;
/** TOTAL séries de n mesures, et l’intervalle x̄ ± facteur · s/√n de chacune. La graine n’est pas choisie d’après le résultat. */
export function intervalles(n: number, facteur: number) {
  const h = generateur(GRAINE + n);
  const k = facteur === 2 ? STUDENT[n]! : 1.96;
  const toutes = Array.from({ length: TOTAL }, () => {
    const x = Array.from({ length: n }, () => mesurer(h));
    const m = x.reduce((a, b) => a + b, 0) / n;
    const s = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1));
    const demi = (k * s) / Math.sqrt(n);
    return { bas: m - demi, haut: m + demi, contient: Math.abs(m - CAPTEUR.mu) <= demi };
  });
  const liste = toutes.slice(0, SERIES);
  const compter = (l: typeof toutes) => l.filter((i) => i.contient).length;
  return { k, liste, contiennent: compter(liste), surTotal: compter(toutes), theorie: entreStudent(k, n - 1), largeur: toutes.reduce((a, i) => a + i.haut - i.bas, 0) / TOTAL };
}

function couverture(n: number, facteur: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const t = intervalles(n, facteur);
  const v = (x: number, chiffres: number) => nombre(x, langue, chiffres);
  const traits = (contient: boolean) => t.liste.flatMap((i, r) => (i.contient === contient ? [[{ x: r + 1, y: i.bas }, { x: r + 1, y: i.haut }]] : []));
  const rates = SERIES - t.contiennent;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 101, pas: 20, nom: fr ? 'série de mesures' : 'batch of readings' },
      y: { min: 18.5, max: 21.5, pas: 0.5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        ...traits(true).map((points, i) => ({ nom: i ? '' : fr ? 'intervalle qui contient μ' : 'interval that contains μ', genre: 'aire' as const, points })),
        // Un raté se voit à son trait plus foncé et plus épais.
        ...traits(false).map((points, i) => ({ nom: i ? '' : fr ? 'intervalle qui rate μ' : 'interval that misses μ', genre: 'second' as const, points })),
        { nom: fr ? 'vraie valeur, μ = 20,0 °C' : 'true value, μ = 20.0 °C', genre: 'reference', points: [{ x: 0, y: CAPTEUR.mu }, { x: 101, y: CAPTEUR.mu }] },
      ],
    }),
    instant: () =>
      fr
        ? `${SERIES} séries de ${n} mesures. Facteur : ${v(t.k, facteur === 2 ? 3 : 2)}. ${t.contiennent} intervalles contiennent 20,0 °C, ${rates} le ${rates > 1 ? 'ratent' : 'rate'}.`
        : `${SERIES} batches of ${n} readings. Factor: ${v(t.k, facteur === 2 ? 3 : 2)}. ${t.contiennent} intervals contain 20.0 °C, ${rates} ${rates > 1 ? 'miss' : 'misses'} it.`,
    bilan: fr
      ? `Sur ${TOTAL.toLocaleString(langue)} séries, dont ces ${SERIES} : ${v((100 * t.surTotal) / TOTAL, 1)} % des intervalles contiennent μ. La théorie annonce ${v(100 * t.theorie, 1)} %. Largeur moyenne : ${v(t.largeur, 2)} °C.`
      : `Over ${TOTAL.toLocaleString(langue)} batches, including these ${SERIES}: ${v((100 * t.surTotal) / TOTAL, 1)}% of the intervals contain μ. Theory gives ${v(100 * t.theorie, 1)}%. Mean width: ${v(t.largeur, 2)} °C.`,
  };
}

const definitions: Record<string, Definition> = {
  moyennes: {
    titre: { fr: 'Change le nombre de mesures par moyenne', en: 'Change the number of readings per mean' },
    reglages: {
      grandeur: { nom: { fr: 'Grandeur mesurée', en: 'Measured quantity' }, choix: Object.entries(GRANDEURS).map(([k, g]) => ({ valeur: Number(k), nom: g.nom })), defaut: 1 },
      n: { nom: { fr: 'Mesures par moyenne, n', en: 'Readings per mean, n' }, choix: choix([1, 4, 16, 64], ''), defaut: 4 },
    },
    prediction: {
      question: {
        fr: 'Chaque moyenne est faite de 4 mesures. L’écart type de ces moyennes est proche de 0,10 °C. Si chaque moyenne prend 16 mesures, quatre fois plus, que devient la largeur de la cloche ?',
        en: 'Each mean is made of 4 readings. The standard deviation of these means is close to 0.10 °C. If each mean takes 16 readings, four times more, what happens to the width of the bell?',
      },
      choix: [
        { fr: 'Elle ne change pas : le capteur est le même', en: 'It does not change: the sensor is the same' },
        { fr: 'Elle est divisée par 2', en: 'It is divided by 2' },
        { fr: 'Elle est divisée par 4', en: 'It is divided by 4' },
      ],
      bonne: 1,
      essai: { grandeur: 1, n: 16 },
      consigne: { fr: 'Vérifie : garde le capteur et choisis n = 16.', en: 'Check it: keep the sensor and choose n = 16.' },
      explication: {
        fr: 'Avec 4 mesures, l’écart type théorique est 0,100 °C. Avec 16, il est 0,050 °C : la moitié seulement. Règle maintenant n sur 64 : quatre fois plus de mesures, et encore la moitié, 0,025 °C.',
        en: 'With 4 readings, the theoretical standard deviation is 0.100 °C. With 16, it is 0.050 °C: only half. Now set n to 64: four times more readings, and half again, 0.025 °C.',
      },
    },
    calculer: (v, langue) => cloche(v['grandeur']!, v['n']!, langue),
  },
  intervalles: {
    titre: { fr: 'Combien d’intervalles contiennent la vraie valeur ?', en: 'How many intervals contain the true value?' },
    reglages: {
      n: { nom: { fr: 'Mesures par série, n', en: 'Readings per batch, n' }, choix: choix([3, 5, 30], ''), defaut: 30 },
      facteur: {
        nom: { fr: 'Facteur devant s/√n', en: 'Factor in front of s/√n' },
        choix: [{ valeur: 1, nom: { fr: '1,96, loi normale', en: '1.96, normal' } }, { valeur: 2, nom: { fr: 'Student, selon n', en: 'Student’s t, depends on n' } }],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Avec 30 mesures par série, l’intervalle x̄ ± 1,96 · s/√n contient la vraie valeur dans 94 % des cas environ. Et avec 3 mesures seulement, même formule ?',
        en: 'With 30 readings per batch, the interval x̄ ± 1.96 · s/√n contains the true value in about 94% of cases. What about only 3 readings, with the same formula?',
      },
      choix: [
        { fr: 'Environ 94 % aussi : le calcul s’adapte à n', en: 'About 94% too: the calculation adapts to n' },
        { fr: 'Environ 80 %', en: 'About 80%' },
        { fr: 'Moins de 50 %', en: 'Less than 50%' },
      ],
      bonne: 1,
      essai: { n: 3, facteur: 1 },
      consigne: { fr: 'Vérifie : choisis n = 3, garde le facteur 1,96, et lis la part sur 10 000 séries.', en: 'Check it: choose n = 3, keep the factor 1.96, and read the share over 10,000 batches.' },
      explication: {
        fr: 'Sur 10 000 séries, 81,0 % des intervalles contiennent 20,0 °C ; la théorie annonce 81,1 %. Avec 3 mesures, s est souvent trop petit, et l’intervalle trop étroit. Les 100 séries dessinées en comptent 87, et non 81. Cet écart est normal : avec 100 séries seulement, on lit entre 73 et 88 dans 95 % des cas environ. Règle maintenant le facteur sur « Student » : 4,303 au lieu de 1,96. On remonte à 94,9 % sur 10 000 séries, avec des intervalles plus larges.',
        en: 'Over 10,000 batches, 81.0% of the intervals contain 20.0 °C; theory gives 81.1%. With 3 readings, s is often too small, and the interval too narrow. Among the 100 batches drawn on the graph, the count is 87, not 81. This gap is normal: with only 100 batches, you read between 73 and 88 in about 95% of cases. Now set the factor to “Student’s t”: 4.303 instead of 1.96. We are back to 94.9% over 10,000 batches, with wider intervals.',
      },
    },
    calculer: (v, langue) => couverture(v['n']!, v['facteur']!, langue),
  },
};
export default definitions;
