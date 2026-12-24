// Schémas de la leçon « Explorer une loi avec MCMC ». Lois calculées avec le simulateur ; chaînes montrées : celles du script de référence.
// Couleurs constantes : loi à explorer en violet, chaîne et essais acceptés en bleu, ce qui convient en vert, refus et pièges en rouge.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, croix, coche, repere, suite } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/mcmc.json' with { type: 'json' };
import { lnF } from '../../src/lib/simulateurs/lecons/mcmc.ts';
import { generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

const A = {}, { un, deux, dix, images: I } = python;
const titre = (t, s = 40) => T(400, 58, t, { s });
const bas = (t, c = encre, s = 36) => T(400, 575, t, { c, s });
const S = { a: 'start' }, G = { a: 'end' };
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const plein = (pts, c, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}" opacity="${o}"/>`;
const f = (tau) => Math.exp(lnF(tau) - lnF(10.1));
/** Tirages normaux à graine fixe, pour les nuages d’essais. */
const normales = (graine) => { const h = generateur(graine); return () => Math.sqrt(-2 * Math.log(1 - h())) * Math.cos(2 * Math.PI * h()); };

// Loi à deux paramètres, τ et température dehors, à une constante près.
const Y = [20.1, 18.7, 17.3, 15.9, 15.2, 14.2];
const ln2 = (tau, d) => -Y.reduce((s, y, t) => s + (y - d - (20 - d) * Math.exp(-t / tau)) ** 2, 0) / 0.08 - (d - 5) ** 2 / 2;
/** Sommet de ln2 à dehors fixé, puis au total. */
const sommetTau = (d) => { let [a, b] = [6, 18]; for (let i = 0; i < 60; i++) { const [u, v] = [a + (b - a) / 3, b - (b - a) / 3]; if (ln2(u, d) < ln2(v, d)) a = u; else b = v; } return (a + b) / 2; };
const HAUT = Math.max(...suite(2, 8, 600, (d) => ln2(sommetTau(d), d)));
/** Contour où la loi vaut e^(−seuil) fois son sommet. */
const contour = (seuil) => {
  const [g, d] = [[], []];
  for (const e of suite(1, 9, 1600, (v) => v)) {
    const m = sommetTau(e);
    if (ln2(m, e) < HAUT - seuil) continue;
    const bord = (sens) => { let [a, b] = [m, m + 4 * sens]; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (ln2(c, e) > HAUT - seuil) a = c; else b = c; } return a; };
    g.push([bord(-1), e]); d.push([bord(1), e]);
  }
  return [...g, ...d.reverse()];
};
const C3 = contour(3), C1 = contour(0.7);
const crete = (R) => plein(C3.map((p) => R.p(...p)), lilas) + plein(C1.map((p) => R.p(...p)), '#d3b3e8');
const plan = (z, [x0, x1] = [7.4, 13.4], [y0, y1] = [2, 8]) => Object.assign(repere(x0, x1, y0, y1, z), { x0 });

// --- Chapitre 1 ---
A['01-dix-parametres'] = titre('one night, ten unknowns') + Array.from({ length: 8 }, (_, i) => Bx(50 + (i % 2) * 175, 110 + Math.floor(i / 2) * 95, 165, 85, ciel, bleu)).join('') + lot(Array.from({ length: 8 }, (_, i) => [132 + (i % 2) * 175, 167 + Math.floor(i / 2) * 95, `τ${'₁₂₃₄₅₆₇₈'[i]}`]), { c: bleu, s: 44 }) +
  Bx(450, 110, 310, 165, menthe, vert) + lot([[605, 180, 'outside'], [605, 232, 'shared by all']], { c: vert, s: 36 }) + Bx(450, 310, 310, 165, peche, rouge) + lot([[605, 380, 'noise σ'], [605, 432, 'shared by all']], { c: rouge, s: 36 }) + T(400, 560, '8 + 1 + 1 = 10', { s: 48 });
{
  const l = [['1 parameter', '100', ''], ['2 parameters', '10,000', ''], ['5 parameters', '10¹⁰', '3 hours'], ['10 parameters', '10²⁰', '3 million years']];
  A['02-cout-grille'] = titre('100 values per parameter') + l.map((_, i) => Bx(30, 95 + 105 * i, 740, 90, i === 3 ? peche : '#f1f5fb', i === 3 ? rouge : clair)).join('') +
    lot(l.map((v, i) => [50, 152 + 105 * i, v[0]]), { s: 34, a: 'start' }) + lot(l.map((v, i) => [400, 152 + 105 * i, v[1]]), { s: 40, c: bleu }) + lot(l.slice(2).map((v, i) => [752, 362 + 105 * i, v[2]]), { s: 34, c: rouge, a: 'end' }) + bas('at one million calculations per second');
}
{
  const g = plan({ x: 40, y: 150, l: 330, h: 340 }), d = plan({ x: 430, y: 150, l: 330, h: 340 });
  const cadre = (x) => Bx(x, 150, 330, 340, 'none', gris, 0);
  const grille = suite(7.7, 13.1, 13, (a) => suite(2.25, 7.75, 13, (b) => Pt(...g.p(a, b), gris, 5)).join('')).join('');
  A['03-visiter'] = titre('grid it, or visit it?') + crete(g) + grille + cadre(40) + crete(d) + Ch(I.gibbs.map((p) => d.p(...p)), bleu, 2) + I.gibbs.map((p) => Pt(...d.p(...p), bleu, 6)).join('') + cadre(430) + lot([[205, 128, 'a point everywhere']], { c: gris, s: 34 }) + lot([[595, 128, 'a walk']], { c: bleu, s: 34 }) + bas('purple: where the distribution is high', violet, 34);
}

// --- Chapitre 2 ---
const bosse = (R, a, b, c = violet) => Ch(suite(a, b, 160, (t) => R.p(t, f(t))), c, 7);
{
  const R = repere(9, 11.4, 0, 1.12, { x: 60, y: 130, l: 690, h: 350 });
  const p = (t) => R.p(t, f(t));
  const saut = (a, b, c, h) => Ch(suite(0, 1, 30, (u) => { const [x1, y1] = p(a), [x2, y2] = p(b); return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u - h * 4 * u * (1 - u)]; }), c, 5, '10 9');
  A['04-metropolis'] = titre('always up, sometimes down') + R.axes + bosse(R, 9, 11.4) + saut(10, 10.4, rouge, 100) + saut(10, 10.1, vert, 30) + Pt(...p(10), bleu, 14) + Pt(...p(10.1), vert, 12) + Pt(...p(10.4), rouge, 12) + lot([[R.X(9.93), p(10)[1] - 8, 'you: 10 h']], { c: bleu, a: 'end', s: 34 }) +
    lot([[R.X(10.5), R.Y(0.68), '10.4 h: lower'], [R.X(10.5), R.Y(0.68) + 42, 'yes 60 times in 100']], { c: rouge, a: 'start', s: 30 }) + lot([[R.X(9.02), R.Y(0.62), '10.1 h: higher'], [R.X(9.02), R.Y(0.62) + 42, 'always yes']], { c: vert, a: 'start', s: 30 }) + lot([9, 10, 11].map((v) => [R.X(v), 520, `${v}`]), { c: gris }) + bas('time constant τ (h)', gris, 34);
}
{
  const [a, b, c] = [[400, 175], [160, 430], [640, 430]];
  const paire = ([x1, y1], [x2, y2], k1, k2) => { const d = Math.hypot(x2 - x1, y2 - y1), [u, v] = [(x2 - x1) / d, (y2 - y1) / d], [nx, ny] = [-v * 13, u * 13]; return Fl(x1 + u * k1 + nx, y1 + v * k1 + ny, x2 - u * k2 + nx, y2 - v * k2 + ny, bleu, 6) + Fl(x2 - u * k2 - nx, y2 - v * k2 - ny, x1 + u * k1 - nx, y1 + v * k1 - ny, vert, 6); };
  const disque = ([x, y], k, t, v) => `<circle cx="${x}" cy="${y}" r="${k}" fill="${lilas}" stroke="${violet}" stroke-width="5"/>` + lot([[x, y - 5, t], [x, y + 35, v]], { c: violet, s: 36 });
  A['05-equilibre'] = titre('as many trips out as back') + disque(a, 85, 'A', '50%') + disque(b, 62, 'B', '25%') + disque(c, 62, 'C', '25%') + paire(a, b, 95, 72) + paire(a, c, 95, 72) + paire(b, c, 72, 72) +
    lot([[165, 290, '12.5%'], [635, 290, '12.5%'], [400, 395, '12.5%']], { s: 36 }) + bas('nothing piles up: π does not change', encre, 38);
}
{
  const g = (x, v, c) => v.map((p, i) => Bx(x + 105 * i, 440 - p * 5.4, 85, p * 5.4, c, 'none', 6)).join('') + lot(v.map((p, i) => [x + 42 + 105 * i, 425 - p * 5.4, `${p}%`]), { s: 34 }) + lot(['A', 'B', 'C'].map((t, i) => [x + 42 + 105 * i, 485, t]), { s: 34, c: gris });
  A['06-refus'] = titre('keep the repeats') + g(50, [50, 25, 25], vert) + g(440, [33, 33, 33], rouge) + Lg(40, 442, 360, 442, gris, 4) + Lg(430, 442, 750, 442, gris, 4) + coche(70, 550) + lot([[215, 562, 'refusals counted']], { c: vert, s: 32 }) + croix(440, 550, 12) + lot([[610, 562, 'refusals forgotten']], { c: rouge, s: 32 });
}
{
  const R = repere(9, 11.5, 0, 1.15, { x: 50, y: 100, l: 700, h: 380 }), k = 0.1;
  const total = (suite(9, 11.5, 500, f).reduce((a, b) => a + b, 0) * 2.5) / 500;
  const barres = python.images.histogramme.map((v, i) => { const [x, y] = R.p(9 + i * k, v * total); return Bx(x + 1, y, (700 * k) / 2.5 - 2, 480 - y, '#a9c6f2', 'none', 0); }).join('');
  A['07-programme'] = titre('the chain matches the grid') + barres + R.axes + bosse(R, 9, 11.5) + lot([[75, 180, 'chain'], [75, 222, '10.1 h']], { c: bleu, a: 'start', s: 36 }) + lot([[745, 180, 'grid'], [745, 222, '10.12 h']], { c: violet, a: 'end', s: 36 }) + lot([9, 10, 11].map((v) => [R.X(v), 520, `${v}`]), { c: gris }) + bas('time constant τ (h)', gris, 34);
}
{
  const X = 130, l = [[190, 'small'], [360, 'medium'], [610, 'large']];
  A['08-saut'] = titre('what size of jump?') + l.map(([x, t], i) => Lg(X, 150 + 125 * i, 760, 150 + 125 * i, clair, 4) + Fl(X, 150 + 125 * i, x, 150 + 125 * i, bleu, 9) + Pt(X, 150 + 125 * i, violet, 15)).join('') + lot(l.map(([, t], i) => [760, 135 + 125 * i, t]), { a: 'end', s: 38 }) + lot([[X, 480, '10 h']], { c: violet, s: 38 }) + bas('which one explores best?', encre, 40);
}
{
  const X = (v) => 60 + v * 6.8;
  A['09-taux'] = titre('guides, not targets') + Bx(X(0), 260, 680, 70, '#eef2f8', gris, 0) + Bx(X(10), 260, X(60) - X(10), 70, '#bfe9dc', vert, 0) + [23, 44].map((v) => Lg(X(v), 235, X(v), 355, encre, 8)).join('') + lot([[X(23), 165, 'many'], [X(23), 208, '23%'], [X(44) + 30, 165, 'just one'], [X(44) + 30, 208, '44%']], { s: 36 }) +
    lot([[X(0), 375, '0'], [X(100), 375, '100%']], { c: gris, s: 32 }) + lot([[X(0) - 10, 470, 'too many refusals']], { c: rouge, a: 'start', s: 34 }) + lot([[X(100) + 10, 470, 'jumps too small']], { c: rouge, a: 'end', s: 34 }) + T(X(35), 400, 'fine with many parameters', { c: vert, s: 32 }) + bas('share of accepted tries, by number of parameters', gris, 31);
}
{
  const X = (v) => 60 + v * 32, y = 210, l = [['grid', 10, violet], ['with correction', 10, vert], ['without', 7, rouge]];
  A['10-correction'] = titre('jumps in per cent') + Lg(X(0), y, X(21.5), y, gris, 4) + Fl(X(10), y - 25, X(20), y - 25, bleu, 7) + Fl(X(10), y - 25, X(5), y - 25, bleu, 7) + Pt(X(10), y, violet, 13) + lot([[X(15), y - 48, '× 2'], [X(7.5), y - 48, '÷ 2']], { c: bleu, s: 34 }) + lot([5, 10, 20].map((v) => [X(v), y + 48, `${v} h`]), { s: 34 }) +
    T(400, 335, 'share of the distribution above 15 h', { c: gris, s: 34 }) + l.map(([t, v, c], i) => Bx(330, 362 + 72 * i, v * 32, 52, c, 'none', 6)).join('') + lot(l.map(([t], i) => [315, 400 + 72 * i, t]), { a: 'end', s: 34 }) + lot(l.map(([, v], i) => [345 + v * 32, 400 + 72 * i, `${v}%`]), { a: 'start', s: 36 });
}

// --- Chapitre 3 ---
{
  const R = plan({ x: 90, y: 108, l: 640, h: 257 }), Q = repere(7.4, 13.4, 0, 1.1, { x: 90, y: 400, l: 640, h: 120 }), m = sommetTau(6);
  A['11-conditionnelle'] = titre('freeze one, look at the other') + crete(R) + R.axes + Lg(R.X(7.4), R.Y(6), R.X(13.4), R.Y(6), bleu, 6) + lot([[R.X(13.3), R.Y(6) - 16, 'outside = 6 °C']], { c: bleu, a: 'end', s: 32 }) + lot([3, 5, 7].map((v) => [76, R.Y(v) + 10, `${v}`]), { c: gris, a: 'end', s: 30 }) +
    Q.axes + Ch(suite(7.4, 13.4, 300, (t) => Q.p(t, Math.exp(ln2(t, 6) - ln2(m, 6)))), bleu, 7) + lot([[Q.X(10.2), 450, 'the slice: one bell']], { c: bleu, a: 'start', s: 34 }) + lot([8, 10, 12].map((v) => [Q.X(v), 556, `${v}`]), { c: gris, s: 30 }) + lot([[735, 592, 'time constant τ (h)']], { c: gris, a: 'end', s: 28 }) + lot([[20, 92, 'outside (°C)']], { c: gris, a: 'start', s: 28 });
}
{
  const R = plan({ x: 90, y: 100, l: 640, h: 390 }), pts = [];
  let t0 = 12;
  for (const [t, d] of I.gibbs.slice(0, 14)) { pts.push([t0, d], [t, d]); t0 = t; }
  const c = [[12, 2.35], ...pts];
  A['12-gibbs'] = titre('steps at right angles') + crete(R) + R.axes + Ch(c.map((p) => R.p(...p)), bleu, 5) + c.slice(1).filter((_, i) => i % 2).map((p) => Pt(...R.p(...p), bleu, 9)).join('') + Pt(...R.p(...c[0]), rouge, 12) + lot([[R.X(12) - 24, R.Y(2.35) + 10, 'start']], { c: rouge, a: 'end', s: 34 }) +
    lot([[R.X(10.6), R.Y(7.4), 'short steps,'], [R.X(10.6), R.Y(7.4) + 42, 'a long ridge']], { a: 'start', s: 36 }) + lot([8, 10, 12].map((v) => [R.X(v), 528, `${v}`]), { c: gris, s: 30 }) + lot([3, 5, 7].map((v) => [76, R.Y(v) + 10, `${v}`]), { c: gris, a: 'end', s: 30 }) + lot([[104, 128, 'outside (°C)']], { c: gris, a: 'start', s: 30 }) + bas('time constant τ (h)', gris, 34);
}
{
  const l = [['outside', 'yes: a bell', vert, menthe], ['noise σ', 'yes: a formula', vert, menthe], ['time constant τ', 'a one-axis grid', bleu, ciel]];
  A['13-possible'] = titre('can I draw from its slice?') + l.map(([, , c, fo], i) => Bx(35, 105 + 125 * i, 730, 105, fo, c)).join('') + lot(l.map(([t], i) => [65, 170 + 125 * i, t]), { a: 'start', s: 38 }) + l.map(([, t, c], i) => T(740, 170 + 125 * i, t, { ...G, c, s: 38 })).join('') + bas('otherwise: a Metropolis try on it alone', rouge, 37);
}
{
  const cote = (x0, rho, graine) => {
    const R = repere(-3, 3, -3, 3, { x: x0, y: 110, l: 330, h: 330 }), z = normales(graine), s = Math.sqrt(1 - rho * rho);
    const e = suite(0, 2 * Math.PI, 120, (u) => [2.45 * Math.cos(u), 2.45 * (rho * Math.cos(u) + s * Math.sin(u))]);
    let [a, b] = [-1.6, -1.6 * rho];
    const c = [[a, b]];
    for (let i = 0; i < 12; i++) { b = rho * a + s * z(); c.push([a, b]); a = rho * b + s * z(); c.push([a, b]); }
    return Bx(x0, 110, 330, 330, 'none', gris, 0) + plein(e.map((p) => R.p(...p)), lilas) + Ch(c.map((p) => R.p(...p)), bleu, 4) + Pt(...R.p(...c[0]), rouge, 10);
  };
  A['14-lies'] = titre('more linked, slower') + cote(40, 0.5, 2026) + cote(430, 0.99, 2026) + lot([[205, 490, 'ρ = 0.5'], [595, 490, 'ρ = 0.99']], { c: violet, s: 38 }) + lot([[205, 535, '1.7 sweeps']], { c: vert, s: 36 }) + lot([[595, 535, '100 sweeps']], { c: rouge, s: 36 }) + T(400, 585, 'for one independent draw', { c: gris, s: 32 });
}
{
  const [st, sd, rho] = [deux.tau[1], deux.dehors[1], deux.rho], z = normales(2026), s = Math.sqrt(1 - rho * rho);
  const essais = Array.from({ length: 60 }, () => [z(), z()]);
  const cote = (x0, saut, c) => {
    const R = plan({ x: x0, y: 110, l: 330, h: 330 }, [5.6, 14.6], [0.5, 9.5]);
    return crete(R) + essais.map((e) => saut(...e)).map(([a, b]) => [10.1 + a, 5 + b]).filter(([a, b]) => a > 5.7 && a < 14.5 && b > 0.6 && b < 9.4).map((p) => Pt(...R.p(...p), c, 6)).join('') + Pt(...R.p(10.1, 5), encre, 12) + Bx(x0, 110, 330, 330, 'none', gris, 0);
  };
  A['15-orienter'] = titre('aim along the ridge') + cote(40, (a, b) => [1.7 * st * a, 1.7 * sd * b], rouge) + cote(430, (a, b) => [1.7 * st * a, 1.7 * sd * (rho * a + s * b)], vert) + lot([[205, 490, 'round cloud']], { c: rouge, s: 36 }) + lot([[595, 490, 'slanted cloud']], { c: vert, s: 36 }) + lot([[205, 535, '30 tries'], [595, 535, '8 tries']], { s: 38 }) + T(400, 585, 'for one independent draw', { c: gris, s: 32 });
}

// --- Chapitre 4 ---
/** Entonnoir de Neal : une chaîne HMC (20 pas de 0,3), calculée ici car un dernier bit change ses lancers ; un état [v, w] sur quatre. */
function entonnoir() {
  const z = normales(2026), h = generateur(7);
  const force = ([v, ...w]) => { const e = Math.exp(-v), q = w.reduce((s, u) => s + u * u, 0) * e; return [-v / 9 - 4.5 + q / 2, ...w.map((u) => -u * e)]; };
  const energie = ([v, ...w], p) => v * v / 18 + 4.5 * v + (w.reduce((s, u) => s + u * u, 0) * Math.exp(-v) + p.reduce((s, u) => s + u * u, 0)) / 2;
  let x = Array.from({ length: 10 }, () => 0);
  const suite2 = [];
  for (let i = 0; i < 2500; i++) {
    let p = x.map(z), y = x;
    const H = energie(x, p);
    for (let j = 0; j < 20; j++) {
      let g = force(y);
      p = p.map((u, k) => u + 0.15 * g[k]);
      y = y.map((u, k) => u + 0.3 * p[k]);
      g = force(y);
      p = p.map((u, k) => u + 0.15 * g[k]);
    }
    if (Math.log(1 - h()) < H - energie(y, p)) x = y;
    if (i >= 500 && i % 4 === 0) suite2.push([x[0], x[1]]);
  }
  return suite2;
}
{
  const R = repere(9, 11.3, 0, 1.1, { x: 60, y: 100, l: 680, h: 160 }), Q = repere(9, 11.3, 0, 9, { x: 60, y: 300, l: 680, h: 215 }), V = (t) => -(lnF(t) - lnF(10.1));
  const b = Q.p(10.85, V(10.85)), l = suite(9, 11.3, 160, (t) => t).filter((t) => V(t) < 9);
  A['16-energie'] = titre('flip the hump') + R.axes + bosse(R, 9, 11.3) + Q.axes + Ch(l.map((t) => Q.p(t, V(t))), encre, 7) + Pt(b[0] - 12, b[1] - 16, bleu, 18) + Fl(b[0] - 34, b[1] + 6, b[0] - 100, b[1] + 62, rouge, 7) + lot([[75, 150, 'f']], { c: violet, a: 'start', s: 40 }) + lot([[330, 345, 'V = −ln f']], { s: 36 }) + lot([[480, 455, 'force']], { c: rouge, s: 36 }) + bas('time constant τ, from 9 to 11.3 h', gris, 32);
}
{
  const R = plan({ x: 90, y: 100, l: 640, h: 390 }), t = I.trajectoire;
  A['17-lancer'] = titre('one throw, 12 Verlet steps') + crete(R) + R.axes + Ch(t.map((p) => R.p(...p)), bleu, 6) + t.map((p) => Pt(...R.p(...p), bleu, 8)).join('') + Pt(...R.p(...t[0]), rouge, 13) + Pt(...R.p(...t.at(-1)), vert, 13) + lot([[R.X(11.4) + 24, R.Y(3.5) + 24, 'start']], { c: rouge, a: 'start', s: 36 }) + lot([[R.X(9.3) + 26, R.Y(6.28) - 8, 'the try']], { c: vert, a: 'start', s: 36 }) +
    lot([8, 10, 12].map((v) => [R.X(v), 528, `${v} h`]), { c: gris, s: 30 }) + lot([3, 5, 7].map((v) => [76, R.Y(v) + 10, `${v}`]), { c: gris, a: 'end', s: 30 }) + lot([[104, 128, 'outside (°C)']], { c: gris, a: 'start', s: 30 }) + bas('a single try goes far along the ridge', encre, 36);
}
{
  const e = I.energie, R = repere(0, 12, 2.6, 3.6, { x: 100, y: 105, l: 640, h: 350 });
  A['18-accepter'] = titre('the energy hardly moves') + [2.8, 3, 3.2, 3.4].map((v) => Lg(100, R.Y(v), 740, R.Y(v), clair, 3)).join('') + R.axes + Ch(e.map((v, i) => R.p(i, v)), bleu, 6) + e.map((v, i) => Pt(...R.p(i, v), bleu, 9)).join('') + Pt(...R.p(0, e[0]), rouge, 13) + Pt(...R.p(12, e[12]), vert, 13) + lot([2.8, 3, 3.2, 3.4].map((v) => [88, R.Y(v) + 10, v.toFixed(1)]), { c: gris, a: 'end', s: 30 }) +
    lot([[125, R.Y(2.86), 'start 3.12']], { c: rouge, a: 'start', s: 36 }) + lot([[735, R.Y(2.86), 'arrival 3.26']], { c: vert, a: 'end', s: 36 }) + lot([[100, 495, '0'], [740, 495, '12']], { c: gris, s: 30 }) + lot([[420, 495, 'Verlet step']], { c: gris, s: 32 }) + lot([[110, 95, 'H']], { a: 'start', s: 36 }) + bas('e^(−0.14) = 0.87: yes 87 times in 100', encre, 38);
}
{
  const l = [[35, 120, 'draw', 'a push p', violet, lilas], [430, 120, '12 Verlet', 'steps', bleu, ciel], [430, 330, 'compare', 'H', encre, '#f1f5fb'], [35, 330, 'accept', 'or refuse', vert, menthe]];
  A['19-hmc'] = titre('one HMC turn') + l.map(([x, y, a, b, c, fo]) => Bx(x, y, 335, 135, fo, c) + lot([[x + 167, y + 60, a], [x + 167, y + 105, b]], { c, s: 40 })).join('') + Fl(375, 187, 424, 187, gris, 7) + Fl(597, 260, 597, 324, gris, 7) + Fl(425, 397, 376, 397, gris, 7) + Fl(202, 325, 202, 261, gris, 7) + bas('12 force calculations per try', encre, 38);
}
{
  const l = [['Metropolis, no direction', 700, rouge], ['HMC, no direction', 45, bleu], ['Metropolis, oriented', 40, rouge], ['HMC, oriented', 4, bleu]];
  A['20-reglages'] = titre('price of one independent draw') + T(400, 112, 'ten parameters, number of calculations', { c: gris, s: 34 }) + l.map(([, v, c], i) => Bx(45, 175 + 98 * i, v * 0.62, 40, c, 'none', 6)).join('') + lot(l.map(([t], i) => [45, 165 + 98 * i, t]), { a: 'start', s: 34 }) + lot(l.map(([, v], i) => [62 + v * 0.62, 206 + 98 * i, `about ${v}`]), { a: 'start', s: 36 }) + bas('a force calculation costs more than f', gris, 34);
}
{
  const X = (v) => 40 + v * 330, y = (u) => 420 - 230 * Math.min(1.12, 1.15 * Math.exp(-(((u - 0.5) / 0.13) ** 2)) + 22 * (Math.abs(u - 0.5) - 0.3) ** 2 * (Math.abs(u - 0.5) > 0.3 ? 1 : 0));
  const R = repere(-11, 11, -7, 8, { x: 430, y: 110, l: 330, h: 370 });
  const bord = (v) => 2 * Math.exp(v / 2), ligne = suite(-7, 4.4, 100, (v) => v).filter((v) => bord(v) < 11);
  const zone = (l, c) => plein([...l.map((v) => R.p(-bord(v), v)), ...[...l].reverse().map((v) => R.p(bord(v), v))], c);
  A['21-echecs'] = titre('two traps for the ball') + Ch(suite(0.03, 0.97, 120, (u) => [X(u), y(u)]), encre, 7) + Pt(X(0.8), y(0.8) - 22, bleu, 18) + lot([[X(0.2), 470, 'never seen']], { c: rouge, s: 32 }) + lot([[X(0.8), 470, 'visited']], { c: bleu, s: 32 }) +
    zone(ligne, lilas) + entonnoir().filter(([v, w]) => Math.abs(w) < 10.8 && v < 7.8).map(([v, w]) => Pt(...R.p(w, v), bleu, 3.5)).join('') + Bx(430, R.Y(-3.84), 330, R.Y(-7) - R.Y(-3.84), '#ffb98a', 'none', 0).replace('/>', ' opacity="0.45"/>') + lot([[748, R.Y(-5.05), '10%, almost'], [748, R.Y(-5.05) + 34, 'never seen']], { c: rouge, a: 'end', s: 30 }) + Bx(430, 110, 330, 370, 'none', gris, 0) + lot([[205, 550, 'two valleys'], [595, 550, 'a funnel']], { s: 38 });
}

// --- Chapitre 5 ---
{
  const R = repere(0, 300, 1.2, 8.2, { x: 80, y: 100, l: 660, h: 380 }), c = [bleu, vert, rouge, violet];
  A['22-rodage'] = titre('four starts, one region') + Bx(80, 100, R.X(200) - 80, 380, '#e9edf4', 'none', 0) + I.dehors.map((l, k) => Ch(l.map((v, i) => R.p(3 * i, v)), c[k], 4)).join('') + I.dehors.map((l, k) => Pt(...R.p(0, l[0]), c[k], 11)).join('') + R.axes + lot([2, 4, 6].map((v) => [66, R.Y(v) + 10, `${v}`]), { c: gris, a: 'end', s: 30 }) + lot([0, 100, 200, 300].map((v) => [R.X(v), 518, `${v}`]), { c: gris, s: 30 }) +
    lot([[R.X(100), 142, 'burn-in: thrown away']], { c: gris, s: 34 }) + lot([[R.X(250), 142, 'kept']], { s: 36 }) + lot([[20, 90, 'outside (°C)']], { c: gris, a: 'start', s: 28 }) + bas('number of the throw', gris, 34);
}
{
  const R = repere(-0.6, 15.6, 0, 1.05, { x: 80, y: 100, l: 670, h: 350 });
  A['23-autocorrelation'] = titre('how long does it remember?') + R.axes + un.auto.slice(0, 16).map((v, k) => { const [x, y] = R.p(k, Math.max(v, 0.004)); return Bx(x - 15, y, 30, 450 - y, k ? bleu : gris, 'none', 3); }).join('') + lot([[1, 0.64], [2, 0.41], [3, 0.25]].map(([k, v]) => [R.X(k) + 6, R.Y(v) - 14, v.toFixed(2)]), { s: 30, c: bleu, a: 'start' }).replace(/x="([\d.]+)"/g, (_, x) => `x="${r(+x - 12)}"`) + lot([0, 5, 10, 15].map((k) => [R.X(k), 488, `${k}`]), { c: gris }) + lot([0, 1].map((v) => [66, R.Y(v) + 10, `${v}`]), { c: gris, a: 'end' }) + lot([[745, 150, 'correlation']], { a: 'end', s: 34, c: bleu }) + T(420, 525, 'gap between two states (tries)', { c: gris, s: 32 }) + bas('time 4.4 tries: 19,500 states are worth 4,400', encre, 34);
}
{
  const R = repere(9, 11.3, 0, 1.1, { x: 60, y: 100, l: 480, h: 190 });
  A['24-erreur'] = titre('two different uncertainties') + plein([[R.X(9), 290], ...suite(9, 11.3, 120, (t) => R.p(t, f(t))), [R.X(11.3), 290]], ciel) + Ch(suite(9, 11.3, 120, (t) => R.p(t, f(t))), bleu, 6) + Lg(60, 290, 540, 290, gris, 4) + lot([[765, 165, '0.27 h']], { c: bleu, a: 'end', s: 44 }) + lot([[765, 212, 'readings']], { c: bleu, a: 'end', s: 34 }) + T(60, 330, 'more tries change nothing', { ...S, s: 34 }) +
    Lg(60, 500, 540, 500, gris, 4) + Lg(R.X(10.12), 370, R.X(10.12), 500, vert, 4) + lot([[765, 430, '0.004 h']], { c: vert, a: 'end', s: 44 }) + lot([[765, 477, 'calculation']], { c: vert, a: 'end', s: 34 }) + T(60, 545, 'more tries shrink it', { ...S, s: 34 });
}
{
  const c = [bleu, vert, violet, '#8a6d00'], [bon, faux] = I.modes;
  const cote = (x, l) => { const R = repere(0, 150, 0.8, 1.75, { x, y: 110, l: 335, h: 320 }); return Bx(x, 110, 335, 320, '#fff', gris, 0) + l.map((s, k) => Ch(s.map((v, i) => R.p(i, v)), c[k], 3)).join(''); };
  A['25-r-chapeau'] = titre('do the chains agree?') + cote(40, bon) + cote(425, faux) + lot([[207, 485, 'R̂ = 1.00']], { c: vert, s: 44 }) + lot([[592, 485, 'R̂ = 15']], { c: rouge, s: 44 }) + lot([[207, 540, 'no reason'], [207, 580, 'to refuse']], { s: 36 }) + lot([[592, 540, 'refuse']], { c: rouge, s: 36 });
}
{
  const xm = [-8, -1, 5, -7, 4], L = (F) => -xm.reduce((s, x, i) => s + (x - 10 * Math.cos(2 * Math.PI * F * 0.4 * (i + 1))) ** 2, 0) / 8, m = L(1.5835);
  const R = repere(0, 2.5, 0, 1.1, { x: 50, y: 150, l: 700, h: 260 }), c = (a, b, co) => plein([R.p(a, 0), ...suite(a, b, 500, (F) => R.p(F, Math.exp(L(F) - m))), R.p(b, 0)], co);
  A['26-manquee'] = titre('all looks fine, half is missing') + c(0, 1.25, rouge) + c(1.25, 2.5, vert) + R.axes + [1.4, 1.5, 1.6, 1.7].map((F) => Fl(R.X(F), 512, R.X(F), 465, bleu, 6)).join('') + lot([[R.X(1.78), 505, 'four starts']], { c: bleu, a: 'start', s: 34 }) + lot([[R.X(0.8), 200, 'never seen'], [R.X(0.8), 245, '50%']], { c: rouge, a: 'end', s: 38 }) + lot([[R.X(1.7), 200, 'visited'], [R.X(1.7), 245, '50%']], { c: vert, a: 'start', s: 38 }) +
    lot([[R.X(0.92), 450, '0.92'], [R.X(1.58), 450, '1.58'], [R.X(0), 450, '0'], [R.X(2.5) - 15, 450, '2.5 Hz']], { c: gris, s: 32 }) + bas('R̂ = 1.00, effective size 1,900', encre, 40);
}
{
  const d = (v) => v.toFixed(2), l = [['outside (°C)', 8], ['room 1 (h)', 0], ['room 8 (h)', 7]].map(([t, k]) => [t, d(dix.chaine[0][k]), d(dix.grille[0][k])]);
  l.push(['noise σ (°C)', d(dix.bruit_chaine), d(dix.bruit)]);
  A['27-reponse'] = titre('ten parameters, 88,000 calculations') + lot([[440, 125, 'chains']], { c: bleu, s: 36 }) + lot([[655, 125, 'separate']], { c: violet, s: 36 }) + l.map((_, i) => Bx(35, 145 + 88 * i, 730, 76, i % 2 ? '#fff' : '#f1f5fb', clair)).join('') + lot(l.map(([t], i) => [60, 196 + 88 * i, t]), { a: 'start', s: 36 }) + lot(l.map(([, v], i) => [440, 196 + 88 * i, v]), { c: bleu, s: 40 }) + lot(l.map(([, , v], i) => [655, 196 + 88 * i, v]), { c: violet, s: 40 }) + T(400, 545, `R̂ at most ${dix.R_max}, effective size at least 1,400`, { s: 32 });
}
export default A;
