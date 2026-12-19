import { cadre, trait, texte } from '../figures';
export const bleu = '#116779',
  violet = '#6342a0',
  rouille = '#a24015',
  nuit = '#192c43',
  gris = '#b4c9d4',
  pale = '#e6f4f3',
  blanc = '#fff';
export const serie = (n: number, f: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => f(i)).join('');
export const suite = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
export const fmt = (n: number) => String(Number.isInteger(n) ? n : +n.toPrecision(4)).replace('-', '−');
export const rond = (x: number, y: number, r: number, c = bleu) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
export const ligne = (x: number, y: number, a: number, b: number, c = gris, e = 5) =>
  trait('M' + x + ' ' + y + ' L' + a + ' ' + b, c, e);
export function fleche(x: number, y: number, a: number, b: number, c = bleu, e = 7) {
  const t = Math.atan2(b - y, a - x);
  const fin = (d: number) => ligne(a, b, a - 22 * Math.cos(t + d), b - 22 * Math.sin(t + d), c, e);
  return ligne(x, y, a, b, c, e) + (Math.hypot(a - x, b - y) > 23 ? fin(0.55) + fin(-0.55) : '');
}
export function lib(x: number, y: number, s: number | string, c = nuit, taille = 34) {
  return texte(x, y, typeof s === 'number' ? fmt(s) : s, taille, c);
}
export function caseValeur(x: number, y: number, s: number | string, c = bleu, w = 136) {
  return cadre(x - w / 2, y - 36, w, 72, c) + lib(x, y, s, c === gris ? nuit : blanc, 32);
}
export function etapes(s: (string | number)[], etiquettes: string[], y = 200) {
  const pas = 745 / s.length;
  return serie(s.length, (i) => {
    const x = 27 + (i + 0.5) * pas,
      w = pas - 54,
      c = i === s.length - 1 ? rouille : i === 0 ? bleu : violet;
    return (
      lib(x, y - 78, etiquettes[i]!, c, 31) +
      caseValeur(x, y, s[i]!, c, w) +
      (i < s.length - 1 ? fleche(x + w / 2 + 6, y, x + pas - w / 2 - 9, y, nuit, 5) : '')
    );
  });
}
export function grille(
  l: number,
  h: number,
  n: number,
  m: number,
  w: number,
  remplir: (i: number, j: number) => string,
  ecart = 3,
) {
  return serie(m, (j) =>
    serie(n, (i) =>
      cadre(l + i * w, h + j * w, w - ecart, w - ecart, remplir(i, j), 'none', Math.min(5, w / 8)),
    ),
  );
}
export function bande(x: number, y: number, w: number, p: number, g = bleu, d = violet) {
  const part = Math.max(0, Math.min(p, 1));
  return (
    cadre(x, y, w, 42, d, 'none', 0) +
    cadre(x, y, w * part, 42, g, 'none', 0) +
    ligne(x + w * part, y - 7, x + w * part, y + 49, rouille, 6)
  );
}
export function courbe(n: number, f: (i: number) => [number, number], c = bleu, e = 7) {
  return trait(
    serie(n, (i) => (i === 0 ? 'M' : 'L') + f(i).join(' ')),
    c,
    e,
  );
}
export function graphe(min: number, max: number, bas: number, haut: number) {
  const X = (x: number) => 72 + (650 * (x - min)) / (max - min);
  const Y = (y: number) => 333 - (260 * (y - bas)) / (haut - bas);
  const zero = Math.max(bas, Math.min(0, haut));
  const axe =
    ligne(72, 333, 722, 333) +
    ligne(72, 73, 72, 333) +
    (zero > bas ? ligne(72, Y(zero), 722, Y(zero), gris, 3) : '') +
    lib(83, 370, min, nuit, 30) +
    lib(710, 370, max, nuit, 30);
  const trace = (f: (x: number) => number, c = bleu, e = 7) =>
    courbe(
      121,
      (i) => {
        const v = min + ((max - min) * i) / 120;
        return [X(v), Y(f(v))];
      },
      c,
      e,
    );
  const marque = (a: number, b: number, c = rouille) =>
    ligne(X(a), Y(zero), X(a), Y(b), c, 3) + rond(X(a), Y(b), 13, c);
  return { X, Y, axe, trace, marque };
}
export function trajectoire(u: number[], v: number[], nom: string, autre: string) {
  const min = Math.min(0, ...u, ...v),
    max = Math.max(0.001, ...u, ...v);
  const g = graphe(0, u.length - 1, min, max);
  const dessiner = (a: number[], c: string) =>
    a.length
      ? courbe(a.length, (i) => [g.X(i), g.Y(a[i]!)], c) +
        serie(a.length, (i) => rond(g.X(i), g.Y(a[i]!), a.length > 20 ? 4 : 9, c))
      : '';
  return (
    g.axe +
    dessiner(v, violet) +
    dessiner(u, bleu) +
    lib(215, 35, nom + ' = ' + fmt(u.at(-1)!), bleu, 31) +
    (v.length ? lib(585, 35, autre + ' = ' + fmt(v.at(-1)!), violet, 31) : '')
  );
}
export function rotation(a: number, longueur: number, b: number, second: number) {
  const pos = (t: number, r: number): [number, number] => [
    400 + 158 * r * Math.cos((t * Math.PI) / 180),
    202 - 158 * r * Math.sin((t * Math.PI) / 180),
  ];
  const [x, y] = pos(a, longueur),
    [u, v] = pos(b, second);
  const [p, q] = pos(b, longueur * Math.cos(((a - b) * Math.PI) / 180));
  return (
    rond(400, 202, 158, pale) +
    ligne(150, 202, 650, 202) +
    ligne(400, 26, 400, 378) +
    ligne(x, y, p, q, rouille, 4) +
    fleche(400, 202, u, v, bleu, 11) +
    fleche(400, 202, x, y, violet, 7) +
    rond(p, q, 10, rouille) +
    lib(105, 65, a + '°', violet) +
    lib(690, 340, b + '°', bleu)
  );
}
export function melange(a: number, b: number, p: number, y: number, nom = 'Σ') {
  return (
    ligne(168, 100, 510, 200, bleu, 3 + 22 * p) +
    ligne(168, 300, 510, 200, violet, 3 + 22 * (1 - p)) +
    caseValeur(104, 100, a) +
    caseValeur(104, 300, b, violet) +
    lib(315, 83, fmt(100 * p) + ' %', bleu) +
    lib(315, 320, fmt(100 * (1 - p)) + ' %', violet) +
    rond(505, 200, 45, nuit) +
    lib(505, 200, nom, blanc) +
    fleche(555, 200, 609, 200, nuit) +
    caseValeur(694, 200, y, rouille, 154)
  );
}
export type Vue = (x: number, k: number, y: number, t: (fr: string, en: string) => string) => string;
export { cadre, trait };
