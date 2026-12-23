import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Bilingue, type Definition, type Resultat } from '../types.ts';

/** Hasard rejouable : même graine, mêmes nombres entre 0 et 1 (générateur mulberry32). */
export function generateur(graine: number): () => number {
  let a = graine | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CAPTEUR = { mu: 20, sigma: 0.2 };
/** Arrivées au guichet, en clients par minute (valeur inventée, reprise par les leçons sur les files d’attente). */
export const TAUX = 0.8;

export function binomiale(n: number, p: number, k: number): number {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c * p ** k * (1 - p) ** (n - k);
}
/** Probabilité de k événements quand on en attend m en moyenne. */
export function poisson(m: number, k: number): number {
  let v = Math.exp(-m);
  for (let i = 1; i <= k; i++) v *= m / i;
  return v;
}
export const densiteNormale = (x: number, mu = CAPTEUR.mu, sigma = CAPTEUR.sigma) => Math.exp(-(((x - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));
/** Aire sous la densité normale entre a et b, par la règle de Simpson. */
export function aireNormale(a: number, b: number, mu = CAPTEUR.mu, sigma = CAPTEUR.sigma): number {
  const n = 200;
  const h = (b - a) / n;
  let s = densiteNormale(a, mu, sigma) + densiteNormale(b, mu, sigma);
  for (let i = 1; i < n; i++) s += densiteNormale(a + i * h, mu, sigma) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** Premier k dont la probabilité cumulée dépasse u. */
function inverser(u: number, p: (k: number) => number): number {
  let k = 0;
  for (let cumul = p(0); cumul <= u && k < 60; cumul += p(k)) k++;
  return k;
}

type Loi = {
  nom: Bilingue;
  axe: Bilingue;
  unite: Bilingue;
  /** Barres : début, largeur, nombre ; `entier` : une barre par nombre entier. */
  debut: number;
  largeur: number;
  barres: number;
  entier?: boolean;
  pasX: number;
  max: number;
  chiffres: number;
  tirer: (h: () => number) => number;
  part: (a: number, b: number) => number;
  moyenne: number;
  ecart: number;
};
export const LOIS: Record<number, Loi> = {
  1: {
    nom: { fr: 'mesure du capteur, avant arrondi', en: 'sensor reading, before rounding' }, axe: { fr: 'mesure (°C)', en: 'reading (°C)' }, unite: { fr: '°C', en: '°C' },
    debut: 19.2, largeur: 0.1, barres: 16, pasX: 0.4, max: 40, chiffres: 1,
    tirer: (h) => CAPTEUR.mu + CAPTEUR.sigma * Math.sqrt(-2 * Math.log(1 - h())) * Math.cos(2 * Math.PI * h()),
    part: aireNormale, moyenne: CAPTEUR.mu, ecart: CAPTEUR.sigma,
  },
  2: {
    nom: { fr: 'erreur d’arrondi', en: 'rounding error' }, axe: { fr: 'erreur (°C)', en: 'error (°C)' }, unite: { fr: '°C', en: '°C' },
    debut: -0.05, largeur: 0.01, barres: 10, pasX: 0.05, max: 40, chiffres: 2,
    tirer: (h) => 0.1 * h() - 0.05, part: (a, b) => (b - a) / 0.1, moyenne: 0, ecart: 0.1 / Math.sqrt(12),
  },
  3: {
    nom: { fr: 'clients sans papier, sur 10', en: 'customers without papers, out of 10' }, axe: { fr: 'clients sans papier', en: 'without papers' }, unite: { fr: 'clients', en: 'customers' },
    debut: -0.5, largeur: 1, barres: 11, entier: true, pasX: 1, max: 40, chiffres: 0,
    tirer: (h) => inverser(h(), (k) => binomiale(10, 0.2, k)), part: (a) => binomiale(10, 0.2, Math.round(a + 0.5)), moyenne: 2, ecart: Math.sqrt(1.6),
  },
  4: {
    nom: { fr: 'clients en 5 minutes', en: 'customers in 5 minutes' }, axe: { fr: 'clients en 5 min', en: 'customers in 5 min' }, unite: { fr: 'clients', en: 'customers' },
    debut: -0.5, largeur: 1, barres: 13, entier: true, pasX: 1, max: 40, chiffres: 0,
    tirer: (h) => inverser(h(), (k) => poisson(TAUX * 5, k)), part: (a) => poisson(TAUX * 5, Math.round(a + 0.5)), moyenne: TAUX * 5, ecart: Math.sqrt(TAUX * 5),
  },
  5: {
    nom: { fr: 'attente entre deux clients', en: 'wait between two customers' }, axe: { fr: 'attente (min)', en: 'wait (min)' }, unite: { fr: 'min', en: 'min' },
    debut: 0, largeur: 0.5, barres: 16, pasX: 1, max: 40, chiffres: 1,
    tirer: (h) => -Math.log(1 - h()) / TAUX, part: (a, b) => Math.exp(-TAUX * a) - Math.exp(-TAUX * b), moyenne: 1 / TAUX, ecart: 1 / TAUX,
  },
};
export const GRAINE = 2026;

/** Tirages rangés dans les barres ; `dehors` : ceux qui dépassent la dernière ou la première. */
export function tirages(loi: number, n: number) {
  const l = LOIS[loi]!;
  const h = generateur(GRAINE + loi);
  const comptes = Array.from({ length: l.barres }, () => 0);
  let [dehors, somme, carres] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const x = l.tirer(h);
    somme += x - l.moyenne;
    carres += (x - l.moyenne) ** 2;
    const b = Math.floor((x - l.debut) / l.largeur);
    if (b >= 0 && b < l.barres) comptes[b]!++;
    else dehors++;
  }
  const e = somme / n;
  const parts = comptes.map((_, i) => l.part(l.debut + i * l.largeur, l.debut + (i + 1) * l.largeur));
  return { comptes, dehors, moyenne: l.moyenne + e, ecart: Math.sqrt(carres / n - e * e), parts };
}

function histogramme(loi: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const l = LOIS[loi]!;
  const t = tirages(loi, n);
  const pc = fr ? ' %' : '%';
  const [bas, haut] = [l.debut, l.debut + l.barres * l.largeur];
  const contour: Point[] = [{ x: bas, y: 0 }];
  t.comptes.forEach((c, i) => {
    const y = (100 * c) / n;
    // Chaque barre redescend à zéro : on voit ses deux bords.
    contour.push({ x: bas + i * l.largeur, y: 0 }, { x: bas + i * l.largeur, y }, { x: bas + (i + 1) * l.largeur, y }, { x: bas + (i + 1) * l.largeur, y: 0 });
  });
  const barre = (i: number) =>
    l.entier ? `${i} ${(fr ? i < 2 : i === 1) ? l.unite[langue].slice(0, -1) : l.unite[langue]}` : fr ? `de ${nombre(bas + i * l.largeur, langue, l.chiffres)} à ${nombre(bas + (i + 1) * l.largeur, langue, l.chiffres)} ${l.unite.fr}` : `${nombre(bas + i * l.largeur, langue, l.chiffres)} to ${nombre(bas + (i + 1) * l.largeur, langue, l.chiffres)} ${l.unite.en}`;
  const pleines = t.comptes.flatMap((c, i) => (c ? [i] : []));
  const dire = (i: number) => `${barre(i)}, ${t.comptes[i]! / n < 0.0005 ? `${fr ? 'moins de' : 'less than'} ${nombre(0.1, langue)}` : nombre((100 * t.comptes[i]!) / n, langue)}${pc}`;
  const max = Math.max(...t.comptes);
  const hautes = t.comptes.flatMap((c, i) => (c === max ? [i] : []));
  const sortis = t.dehors ? (fr ? ` Hors du graphique : ${t.dehors.toLocaleString(langue)}.` : ` Off the graph: ${t.dehors.toLocaleString(langue)}.`) : '';
  const v = (x: number, unite = l.unite[langue]) => `${nombre(x, langue, loi === 2 ? 3 : 2)} ${unite}`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: bas, max: haut, pas: l.pasX, nom: l.axe[langue], ...(l.entier && { debut: 0 }) },
      y: { min: 0, max: l.max, pas: 10, nom: fr ? 'part des tirages (%)' : 'share of the draws (%)' },
      series: [
        { nom: fr ? 'tirages' : 'draws', genre: 'aire', points: contour },
        { nom: fr ? 'théorie, pour chaque barre' : 'theory, for each bar', genre: 'points', points: t.parts.map((p, i) => ({ x: bas + (i + 0.5) * l.largeur, y: 100 * p })) },
      ],
    }),
    instant: () =>
      (fr
        ? `${n.toLocaleString(langue)} tirages. Première barre remplie : ${dire(pleines[0]!)}. ${hautes.length > 1 ? `Plus hautes barres, à égalité : ${hautes.map(barre).join(' ; ')}, ${nombre((100 * max) / n, langue)} % chacune` : `Barre la plus haute : ${dire(hautes[0]!)}`}. Dernière : ${dire(pleines.at(-1)!)}.`
        : `${n.toLocaleString(langue)} draws. First filled bar: ${dire(pleines[0]!)}. ${hautes.length > 1 ? `Tallest bars, tied: ${hautes.map(barre).join('; ')}, ${nombre((100 * max) / n, langue)}% each` : `Tallest bar: ${dire(hautes[0]!)}`}. Last: ${dire(pleines.at(-1)!)}.`) + sortis,
    bilan: fr
      ? `Moyenne des tirages : ${v(t.moyenne)} ; en théorie, ${v(l.moyenne)}. Écart type des tirages : ${v(t.ecart)} ; en théorie, ${v(l.ecart)}.`
      : `Mean of the draws: ${v(t.moyenne)}; in theory, ${v(l.moyenne)}. Standard deviation of the draws: ${v(t.ecart)}; in theory, ${v(l.ecart)}.`,
  };
}

export const POMPES = 10000;
/** Part des pompes en panne que le détecteur signale. */
export const DETECTION = 0.9;
/** Effectifs sur 10 000 pompes ; `base` et `fausses` en %. */
export function detecteur(base: number, fausses: number) {
  const panne = (POMPES * base) / 100;
  const saines = POMPES - panne;
  const vraies = Math.round(panne * DETECTION);
  const erreurs = Math.round((saines * fausses) / 100);
  return { panne, saines, vraies, erreurs, alarmes: vraies + erreurs, apres: vraies / (vraies + erreurs), silence: (panne - vraies) / (POMPES - vraies - erreurs) };
}

function alarmes(base: number, fausses: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const d = detecteur(base, fausses);
  const e = (x: number) => x.toLocaleString(langue);
  return {
    images: 1,
    dessin: () => ({
      entetes: fr ? ['', 'en panne', 'saines', 'total'] : ['', 'faulty', 'healthy', 'total'],
      lignes: [
        [fr ? 'alarme' : 'alarm', e(d.vraies), e(d.erreurs), e(d.alarmes)],
        [fr ? 'silence' : 'silence', e(d.panne - d.vraies), e(d.saines - d.erreurs), e(POMPES - d.alarmes)],
        ['total', e(d.panne), e(d.saines), e(POMPES)],
      ],
      fort: 0,
    }),
    instant: () =>
      fr
        ? `${e(POMPES)} pompes, dont ${e(d.panne)} en panne. ${e(d.alarmes)} alarmes : ${e(d.vraies)} viennent d’une pompe en panne, ${e(d.erreurs)} d’une pompe saine.`
        : `${e(POMPES)} pumps, ${e(d.panne)} of them faulty. ${e(d.alarmes)} alarms: ${e(d.vraies)} come from a faulty pump, ${e(d.erreurs)} from a healthy one.`,
    bilan: fr
      ? `Quand l’alarme sonne, la pompe est en panne dans ${nombre(100 * d.apres, langue, 0)} % des cas.`
      : `When the alarm sounds, the pump is faulty in ${nombre(100 * d.apres, langue, 0)}% of cases.`,
  };
}

const definitions: Record<string, Definition> = {
  tirages: {
    titre: { fr: 'Tire au hasard et regarde la forme', en: 'Draw at random and watch the shape' },
    reglages: {
      loi: { nom: { fr: 'Situation', en: 'Situation' }, choix: Object.entries(LOIS).map(([k, l]) => ({ valeur: Number(k), nom: l.nom })), defaut: 1 },
      n: { nom: { fr: 'Nombre de tirages', en: 'Number of draws' }, choix: choix([10, 100, 1000, 10000], ''), defaut: 1000 },
    },
    prediction: {
      question: {
        fr: 'Pour le capteur, l’histogramme fait une bosse autour de la moyenne. Au guichet, il passe en moyenne 1,25 min entre deux clients. Quelle forme aura l’histogramme de ces attentes ?',
        en: 'For the sensor, the histogram has a hump around the mean. At the counter, there are 1.25 min between two customers on average. What shape will the histogram of these waits have?',
      },
      choix: [
        { fr: 'Une bosse autour de 1,25 min', en: 'A hump around 1.25 min' },
        { fr: 'Des barres à peu près égales', en: 'Bars of roughly equal height' },
        { fr: 'La plus haute barre tout à gauche, puis une descente', en: 'The tallest bar at the far left, then a descent' },
      ],
      bonne: 2,
      essai: { loi: 5, n: 1000 },
      consigne: { fr: 'Vérifie : choisis « attente entre deux clients » et garde 1 000 tirages.', en: 'Check it: choose “wait between two customers” and keep 1,000 draws.' },
      explication: {
        fr: 'La première barre, de 0 à 0,5 min, est la plus haute : 33,5 % des tirages. Ensuite, elles descendent. La moyenne, 1,30 min ici, est tirée vers la droite par les longues attentes. Règle maintenant sur 10 tirages : une barre isolée, de 3,5 à 4,0 min, monte à 20,0 %. Dix tirages ne suffisent pas pour juger une forme.',
        en: 'The first bar, 0 to 0.5 min, is the tallest: 33.5% of the draws. After that, they go down. The mean, 1.30 min here, is pulled to the right by the long waits. Now set it to 10 draws: a lone bar, from 3.5 to 4.0 min, rises to 20.0%. Ten draws are not enough to judge a shape.',
      },
    },
    calculer: (v, langue) => histogramme(v['loi']!, v['n']!, langue),
  },
  'taux-de-base': {
    titre: { fr: 'L’alarme sonne : panne ou fausse alerte ?', en: 'The alarm sounds: fault or false alarm?' },
    reglages: {
      base: { nom: { fr: 'Pompes en panne', en: 'Faulty pumps' }, choix: choix([1, 2, 10, 50], '%'), defaut: 50 },
      fausses: { nom: { fr: 'Fausses alarmes parmi les pompes saines', en: 'False alarms among healthy pumps' }, choix: choix([1, 5, 20], '%'), defaut: 5 },
    },
    prediction: {
      question: {
        fr: 'Le détecteur signale 90 % des pompes en panne. Il sonne à tort pour 5 % des pompes saines. Si la moitié des pompes sont en panne, une alarme annonce une vraie panne dans 95 % des cas. Et si 2 % seulement sont en panne ?',
        en: 'The detector reports 90% of faulty pumps. It sounds by mistake for 5% of healthy pumps. If half of the pumps are faulty, an alarm means a real fault in 95% of cases. What if only 2% are faulty?',
      },
      choix: [
        { fr: 'Encore plus de 90 % des cas', en: 'Still more than 90% of cases' },
        { fr: 'Environ la moitié des cas', en: 'About half of the cases' },
        { fr: 'Moins d’un cas sur trois', en: 'Less than one case in three' },
      ],
      bonne: 2,
      essai: { base: 2, fausses: 5 },
      consigne: { fr: 'Vérifie : règle « pompes en panne » sur 2 % et garde 5 % de fausses alarmes.', en: 'Check it: set “faulty pumps” to 2% and keep 5% false alarms.' },
      explication: {
        fr: 'Sur 670 alarmes, 180 seulement viennent d’une pompe en panne : 27 %. Les pompes saines sont si nombreuses que leurs 490 fausses alarmes l’emportent. Règle maintenant les fausses alarmes sur 1 % : on monte à 65 %.',
        en: 'Out of 670 alarms, only 180 come from a faulty pump: 27%. There are so many healthy pumps that their 490 false alarms win. Now set false alarms to 1%: it goes up to 65%.',
      },
    },
    calculer: (v, langue) => alarmes(v['base']!, v['fausses']!, langue),
  },
};
export default definitions;
