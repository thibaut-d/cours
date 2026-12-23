import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, croix, coche, halo, repere, repereLog, cercle, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';
import { bord, dansEtang } from '../../src/lib/simulateurs/lecons/tirer-au-hasard.ts';
import { densiteNormale, generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

// Couleurs : nombres au hasard et grains en bleu, étang et valeur vraie en vert, ce qui trompe en rouge, lois en violet.
const N = JSON.parse(readFileSync('src/lib/simulateurs/references/tirer-au-hasard.json', 'utf8'));
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const courbe = (R, g, a, b, c = violet, e = 7) => Ch(suite(a, b, 160, (x) => R.p(x, g(x))), c, e);
const aire = (R, g, a, b, fond) => `<path d="M${r(R.X(a))} ${r(R.Y(0))}L${suite(a, b, 80, (x) => R.p(x, g(x)).map(r).join(' ')).join('L')}L${r(R.X(b))} ${r(R.Y(0))}Z" fill="${fond}"/>`;
const mille = (n) => n.toLocaleString('en');
/** Suite du petit générateur x → (a · x + c) mod m, sur un tour. */
const tour = (a, c, m, x = 0, n = m) => Array.from({ length: n }, () => { const v = x; x = (a * x + c) % m; return v; });
/** Terrain carré vu de dessus, et son étang ; `k` pixels pour le côté. */
const terrain = (x0, y0, k, fond = menthe) => {
  const p = (x, y) => [x0 + (x * k) / 100, y0 + k - (y * k) / 100];
  const contour = suite(0, 2 * Math.PI, 120, (u) => p(50 + bord(u) * Math.cos(u), 50 + bord(u) * Math.sin(u)));
  return { p, svg: Bx(x0, y0, k, k, '#fbf7ee', gris, 0) + `<path d="M${contour.map((q) => q.map(r).join(' ')).join('L')}Z" fill="${fond}" stroke="${vert}" stroke-width="5"/>` };
};
const f = (x) => 6 * x * (1 - x);

// --- Chapitre 1 ---
{
  const l = tour(5, 3, 16, 0, 6);
  A['01-generateur'] = titre('each number makes the next one') + l.slice(0, 5).map((v, i) => boite(35 + i * 152, 130, 110, 100, `${v}`, bleu, ciel, 52) + (i < 4 ? Fl(149 + i * 152, 180, 183 + i * 152, 180, gris, 6) : '')).join('') +
    T(400, 325, 'next = (5 × x + 3) mod 16', { c: violet, s: 46 }) + T(400, 400, '5 × 13 + 3 = 68 = 4 × 16 + 4', { c: gris, s: 36 }) + T(400, 490, '13 / 16 = 0.81', { c: bleu, s: 46 }) + T(400, 560, 'divided by 16: from 0 to 1', { s: 38 });
}
{
  const ligne = (y, g, t, c, fo) => { const l = tour(5, 3, 16, g, 5); return T(40, y + 58, t, { ...S, c, s: 38 }) + Bx(250, y, 510, 86, fo, c) + T(505, y + 58, l.join('\u2003'), { c, s: 42 }); };
  A['02-graine'] = titre('same seed, same numbers') + ligne(110, 7, 'seed 7', bleu, ciel) + ligne(215, 7, 'seed 7', bleu, ciel) + ligne(350, 10, 'seed 10', violet, lilas) + T(510, 500, 'another seed, another start', { c: violet, s: 36 }) + T(400, 565, 'write the seed next to the result', { s: 38 });
}
{
  const roue = (cx, l, c, t) => {
    const K = cercle(cx, 290, 140), ang = (i) => Math.PI / 2 - (2 * Math.PI * i) / l.length;
    return (l.length > 8 ? K.trait(clair, 4) + K.arcFleche(Math.PI, 0.1, 95, c, 5) : l.map((_, i) => K.arcFleche(ang(i) - 0.3, ang(i + 1) + 0.3, 140, c, 4)).join('')) + l.map((v, i) => { const [x, y] = K.p(ang(i)); return l.length > 8 ? Pt(x, y, c, 13) : `<circle cx="${r(x)}" cy="${r(y)}" r="21" fill="#fff"/>` + T(x, y + 11, `${v}`, { c, s: 30 }); }).join('') + T(cx, 305, t, { c, s: 60 });
  };
  A['03-periode'] = titre('the numbers go round in a circle') + roue(205, tour(5, 3, 16), bleu, '16') + roue(595, tour(7, 3, 16, 0, 4), rouge, '4') + T(205, 510, '5 × x + 3', { c: bleu, s: 40 }) + T(595, 510, '7 × x + 3', { c: rouge, s: 40 }) + T(400, 570, 'numbers before it repeats', { s: 36 });
}
{
  const nuage = (x0, u, c) => Bx(x0, 105, 350, 350, '#fff', gris, 0) + u.map((v, i) => Pt(x0 + 350 * v, 455 - 350 * u[(i + 1) % u.length], c, 2.2)).join('');
  const h = generateur(2026);
  A['04-alignement'] = titre('each dot: a number and the next') + nuage(35, tour(257, 1, 2048).map((v) => v / 2048), rouge) + nuage(415, Array.from({ length: 2048 }, h), bleu) + T(210, 505, 'poor: 15 lines', { c: rouge, s: 38 }) + T(590, 505, 'good: no pattern', { c: bleu, s: 38 }) + T(400, 565, '2,048 numbers on each side', { c: gris, s: 34 });
}
{
  const ligne = (y, t, m, v, c) => T(40, y, t, { ...S, c, s: 40 }) + (m ? coche(450, y - 14) : croix(450, y - 14)) + (v ? coche(660, y - 14) : croix(660, y - 14));
  A['05-tester'] = titre('one test passed is not a proof') + T(450, 145, 'mean', { s: 38 }) + T(660, 145, 'empty boxes', { s: 38 }) + Lg(40, 170, 760, 170, clair, 4) + ligne(240, '257 × x + 1', 1, 0, rouge) + ligne(330, '65 × x + 1', 1, 1, violet) + ligne(420, 'NumPy', 1, 1, bleu) + Bx(60, 465, 680, 100, lilas, violet) + T(400, 528, '65 × x + 1 still lies on 63 lines', { c: violet, s: 38 });
}
A['06-secret'] = titre('random enough for sand, not for secrets', 38) + boite(40, 110, 330, 100, 'random', bleu, ciel, 46) + boite(430, 110, 330, 100, 'secrets', vert, menthe, 46) + T(205, 270, 'simulation', { c: bleu, s: 38 }) + T(595, 270, 'passwords, keys', { c: vert, s: 38 }) + Fl(205, 295, 205, 365, gris) + Fl(595, 295, 595, 365, gris) + T(205, 415, 'next number', { s: 36 }) + T(205, 462, 'can be worked out', { c: rouge, s: 36 }) + T(595, 415, 'next number', { s: 36 }) + T(595, 462, 'made to stay hidden', { c: vert, s: 36 }) + T(400, 555, 'two tools, two jobs', { s: 40 });

// --- Chapitre 2 ---
const attente = (t) => 1 - Math.exp(-0.8 * t);
{
  const R = repere(0, 5, 0, 1.08, { x: 130, y: 95, l: 620, h: 395 });
  const x = (u) => -Math.log(1 - u) / 0.8;
  A['07-inversion'] = titre('go in by the height, come out below', 40) + courbe(R, attente, 0, 5) + R.axes + [[0.5, bleu], [0.9, vert]].map(([u, c]) => Fl(R.X(0), R.Y(u), R.X(x(u)) - 4, R.Y(u), c, 5) + Fl(R.X(x(u)), R.Y(u) + 4, R.X(x(u)), R.Y(0) - 2, c, 5) + T(118, R.Y(u) + 12, `${u}`, { ...G, c, s: 36 }) + T(R.X(x(u)), 535, x(u).toFixed(2), { c, s: 38 })).join('') + T(118, R.Y(1) + 2, '1', { ...G, s: 34 }) + T(118, 495, '0', { ...G, s: 34 }) + T(705, R.Y(0.86), 'F', { c: violet, s: 48 }) + T(20, 300, 'U', { ...S, c: encre, s: 44 }) + T(440, 585, 'X: waiting time (min)', { c: gris, s: 34 });
}
{
  const R = repere(0, 6, 0, 0.85, { x: 130, y: 110, l: 610, h: 370 });
  const h = generateur(2026), c = Array(20).fill(0);
  for (let i = 0; i < 10000; i++) { const b = Math.floor(-Math.log(1 - h()) / 0.8 / 0.3); if (b < 20) c[b]++; }
  A['08-attente'] = titre('X = −ln(1 − U) / 0.8', 46) + c.map((k, i) => Bx(R.X(i * 0.3), R.Y(k / 3000), R.X(0.3) - R.X(0), R.Y(0) - R.Y(k / 3000), ciel, bleu, 0)).join('') + courbe(R, (t) => 0.8 * Math.exp(-0.8 * t), 0, 6) + R.axes + T(118, R.Y(0.8) + 10, '0.8', { ...G, s: 34 }) + T(118, 490, '0', { ...G, s: 34 }) + [2, 4, 6].map((v) => T(R.X(v), 525, `${v}`)).join('') + T(R.X(1.5), 170, '10,000 draws', { ...S, c: bleu, s: 40 }) + T(R.X(1.5), 225, 'curve: the density wanted', { ...S, c: violet, s: 36 }) + T(435, 580, 'waiting time (min)', { c: gris, s: 34 });
}
{
  const R = repere(-0.4, 2.8, 0, 1.08, { x: 130, y: 95, l: 620, h: 395 });
  const m = (x0, x1, y) => Lg(R.X(x0), R.Y(y), R.X(x1), R.Y(y), violet, 8);
  A['09-marches'] = titre('0, 1 or 2 documents: a staircase F', 40) + R.axes + m(0, 1, 0.5) + m(1, 2, 0.8) + m(2, 2.8, 1) + [[0, 0, 0.5], [1, 0.5, 0.8], [2, 0.8, 1]].map(([x, a, b]) => Lg(R.X(x), R.Y(a), R.X(x), R.Y(b), violet, 4, '10 10')).join('') + Fl(R.X(-0.4), R.Y(0.62), R.X(1) - 4, R.Y(0.62), bleu, 6) + Fl(R.X(1), R.Y(0.62) + 4, R.X(1), R.Y(0) - 2, bleu, 6) +
    T(118, R.Y(0.62) + 5, '0.62', { ...G, c: bleu, s: 36 }) + T(118, R.Y(0.5) + 18, '0.5', { ...G, s: 34 }) + T(118, R.Y(0.8) + 12, '0.8', { ...G, s: 34 }) + T(118, R.Y(1) + 10, '1', { ...G, s: 34 }) + [0, 1, 2].map((v) => T(R.X(v), 535, `${v}`, { c: v === 1 ? bleu : encre, s: v === 1 ? 46 : 38 })).join('') + T(440, 585, 'U = 0.62 gives 1 document', { c: bleu, s: 36 });
}
{
  const R = repere(0, 1, 0, 1.65, { x: 110, y: 100, l: 640, h: 380 });
  const h = generateur(2026), pts = Array.from({ length: 220 }, () => [h(), 1.5 * h()]);
  A['10-rejet'] = titre('throw into the box, keep what is below', 40) + aire(R, f, 0, 1, lilas) + Bx(R.X(0), R.Y(1.5), 640, R.Y(0) - R.Y(1.5), 'none', gris, 0) + pts.map(([x, y]) => (y <= f(x) ? Pt(...R.p(x, y), bleu, 6) : `<circle cx="${r(R.X(x))}" cy="${r(R.Y(y))}" r="5" fill="#fff" stroke="${rouge}" stroke-width="3"/>`)).join('') + courbe(R, f, 0, 1) + T(98, R.Y(1.5) + 12, '1.5', { ...G, s: 34 }) + T(98, 490, '0', { ...G, s: 34 }) + T(R.X(1), 522, '1', { s: 34 }) + T(430, 522, 'arrival time (h)', { c: gris, s: 32 }) + Pt(190, 565, bleu, 10) + T(212, 577, 'kept', { ...S, c: bleu, s: 38 }) + `<circle cx="440" cy="565" r="9" fill="#fff" stroke="${rouge}" stroke-width="4"/>` + T(462, 577, 'thrown away', { ...S, c: rouge, s: 38 });
}
{
  const bloc = (x0, M, t, c) => {
    const R = repere(0, 1, 0, 1.65, { x: x0, y: 130, l: 320, h: 290 }), g = (x) => Math.min(f(x), M);
    return aire(R, g, 0, 1, M < 1.5 ? peche : lilas) + courbe(R, f, 0, 1, clair, 6) + courbe(R, g, 0, 1, c, 7) + Lg(R.X(0), R.Y(M), R.X(1), R.Y(M), encre, 4, '12 10') + Lg(R.X(0), R.Y(0), R.X(1), R.Y(0), gris, 4) + T(x0 + 160, 475, t, { c, s: 42 });
  };
  A['11-plafond'] = titre('the ceiling must cover the curve') + bloc(50, 1.5, 'M = 1.5', violet) + bloc(430, 1.2, 'M = 1.2', rouge) + T(210, 530, 'right shape', { c: violet, s: 38 }) + T(590, 530, 'top cut off', { c: rouge, s: 38 }) + T(400, 583, 'and no error message', { s: 34 });
}

// --- Chapitre 3 ---
const semer = (t, pts, k = 7) => pts.map(([x, y]) => (dansEtang(x, y) ? Pt(...t.p(x, y), bleu, k) : `<circle cx="${r(t.p(x, y)[0])}" cy="${r(t.p(x, y)[1])}" r="${k - 1}" fill="#fff" stroke="${gris}" stroke-width="3"/>`)).join('');
{
  const t = terrain(40, 95, 440);
  A['12-compter'] = titre('100 grains, 28 in the water') + t.svg + semer(t, N.grains) + T(260, 580, '100 m × 100 m', { s: 36 }) + T(515, 190, '28 / 100', { ...S, c: bleu, s: 50 }) + T(515, 250, '× 10,000 m²', { ...S, s: 40 }) + T(515, 335, '= 2,800 m²', { ...S, c: bleu, s: 46 }) + T(515, 440, 'true area:', { ...S, c: vert, s: 38 }) + T(515, 490, '2,000 m²', { ...S, c: vert, s: 44 });
}
{
  // Coupe de l’étang par le milieu : profondeur 3(1 − ρ²), ρ compté de part et d’autre du centre.
  const R = repere(0, 100, 0, 3.4, { x: 70, y: 330, l: 660, h: 0 });
  const Y = (d) => 180 + d * 80, [g, dr] = [50 - bord(Math.PI), 50 + bord(0)];
  const fond = (x) => 3 * (1 - (x < 50 ? (50 - x) / bord(Math.PI) : (x - 50) / bord(0)) ** 2);
  const jets = [8, 24, 37, 52, 66, 90];
  A['13-moyenne'] = titre('one depth per grain, then the mean', 40) + `<path d="M${r(R.X(g))} ${Y(0)}L${suite(g, dr, 80, (x) => `${r(R.X(x))} ${r(Y(Math.max(0, fond(x))))}`).join('L')}Z" fill="${menthe}" stroke="${vert}" stroke-width="5"/>` + Lg(70, Y(0), 730, Y(0), gris, 5) + jets.map((x) => { const d = x > g && x < dr ? fond(x) : 0; return (d ? Fl(R.X(x), Y(0), R.X(x), Y(d) - 2, bleu, 5) : '') + Pt(R.X(x), Y(0) - 12, bleu, 11) + T(R.X(x), 142, d ? d.toFixed(1) : '0', { c: bleu, s: 36 }); }).join('') + T(400, 480, 'mean depth × 10,000 m²', { c: bleu, s: 44 }) + T(400, 545, '= volume of water', { c: vert, s: 44 });
}
{
  const h = generateur(7);
  A['14-refaire'] = titre('throw again: another answer') + [0, 1, 2].map((i) => { const t = terrain(30 + i * 255, 110, 230); return t.svg + semer(t, Array.from({ length: 100 }, () => [100 * h(), 100 * h()]), 4.5) + T(145 + i * 255, 395, `run ${i + 1}`, { c: gris, s: 36 }); }).join('') + T(400, 480, '100 grains each time', { c: bleu, s: 42 }) + T(400, 555, 'how many for one more decimal?', { s: 42 });
}
{
  const R = repere(600, 3400, 0, 0.00107, { x: 60, y: 110, l: 680, h: 350 });
  const g = (x) => densiteNormale(x, 2000, 400);
  A['15-erreur-type'] = titre('many runs of 100 grains') + aire(R, g, 1600, 2400, ciel) + courbe(R, g, 600, 3400, bleu) + Lg(60, 460, 740, 460, gris, 4) + Lg(R.X(2000), R.Y(0), R.X(2000), R.Y(0.001), vert, 6, '12 10') + Fl(R.X(2000), 360, R.X(2400), 360, rouge, 6) + T(R.X(2200) + 4, 345, '400', { c: rouge, s: 38 }) + [1200, 2000, 2800].map((v) => T(R.X(v), 505, mille(v), { c: v === 2000 ? vert : encre, s: 36 })).join('') + T(400, 560, 'estimated area (m²)', { c: gris, s: 34 }) + T(R.X(2480), 200, 'usual error:', { ...S, c: rouge, s: 38 }) + T(R.X(2480), 250, '400 m²', { ...S, c: rouge, s: 44 });
}
{
  const X = (v) => 110 + ((v - 1700) / 2100) * 640;
  A['16-intervalle'] = titre('the answer, with its margin') + Lg(X(2000), 105, X(2000), 455, vert, 6, '12 10') + [[100, 2800, 884], [1000, 2030, 249], [10000, 2037, 79]].map(([n, m, d], i) => { const y = 180 + i * 110; return Lg(X(m - d), y, X(m + d), y, bleu, 12) + Pt(X(m), y, encre, 12) + (i ? T(X(m + d) + 30, y + 12, `${mille(n)}: ${mille(m)} ± ${d}`, { ...S, c: bleu, s: 38 }) : T(X(2800), y - 28, '100: 2,800 ± 884', { c: bleu, s: 38 })); }).join('') + T(X(2000), 500, '2,000 m²: true area', { ...S, c: vert, s: 38 }).replace(`x="${r(X(2000))}"`, `x="${r(X(2000) - 20)}"`) + T(400, 570, 'grains: estimated area ± margin (m²)', { c: gris, s: 34 });
}
{
  const l = N.simulateur.find((s) => s.n === 1000 && s.graine === 2026).surfaces.slice(0, 40);
  const R = repere(0, 41, 1250, 2750, { x: 130, y: 100, l: 620, h: 380 });
  const e = l.map((s) => { const p = s / 10000; return [s, 1.96 * 10000 * Math.sqrt((p * (1 - p)) / 999)]; }), rate = ([s, d]) => Math.abs(s - 2000) > d;
  A['17-couverture'] = titre('40 runs of 1,000 grains', 42) + R.axes + e.map(([s, d], i) => Lg(R.X(i + 1), R.Y(s - d), R.X(i + 1), R.Y(s + d), rate([s, d]) ? rouge : '#7ea8f0', rate([s, d]) ? 8 : 5).replace('round', 'butt')).join('') + Lg(R.X(0), R.Y(2000), R.X(41), R.Y(2000), vert, 3) + T(118, R.Y(2000) + 12, '2,000', { ...G, c: vert, s: 36 }) + T(118, R.Y(2500) + 12, '2,500', { ...G, s: 34 }) + T(118, R.Y(1500) + 12, '1,500', { ...G, s: 34 }) + T(20, 98, 'm²', { ...S, c: gris, s: 32 }) + T(400, 535, `${e.filter(rate).length} intervals miss the true area`, { c: rouge, s: 40 }) + T(400, 583, 'about 2 expected: 40 runs are too few', { s: 34 });
  A.rates17 = e.filter(rate).length;
}
{
  const t = terrain(40, 110, 340, 'none');
  const h = generateur(2026);
  const carre = Bx(40, 110, 340, 340, '#fbf7ee', gris, 0);
  A['18-rare'] = titre('a tiny pond: 10 m² out of 10,000') + carre + Array.from({ length: 1000 }, () => t.p(100 * h(), 100 * h())).map(([x, y]) => Pt(x, y, '#7ea8f0', 2.6)).join('') + `<circle cx="280" cy="210" r="${r(Math.sqrt(10 / Math.PI) * 3.4)}" fill="${vert}"/>` + `<circle cx="280" cy="210" r="28" fill="none" stroke="${vert}" stroke-width="5"/>` + T(210, 500, '1,000 grains', { c: bleu, s: 36 }) + T(410, 170, '37% of runs:', { ...S, s: 38 }) + T(410, 220, 'no grain in it', { ...S, s: 38 }) + T(410, 310, '0 ± 0 m²', { ...S, c: rouge, s: 54 }) + croix(700, 292, 20) + T(410, 400, 'say instead:', { ...S, s: 38 }) + T(410, 460, 'at most 30 m²', { ...S, c: vert, s: 46 }) + T(400, 565, 'nothing seen is not nothing there', { s: 38 });
}

// --- Chapitre 4 ---
{
  const R = repereLog(100, 1e6, 1, 1000, { z: { x: 130, y: 105, l: 600, h: 370 } });
  A['19-racine'] = titre('100 times more grains, error ÷ 10', 42) + R.grille + R.axes + Ch([R.p(100, 400), R.p(1e6, 4)], violet, 6) + N.rms.map(([n, e]) => Pt(...R.p(n, e), bleu, 13)).join('') + [[100, 400], [10000, 40], [1e6, 4]].map(([n, e]) => halo(T(R.X(n) + (n === 1e6 ? -15 : 22), R.Y(e) - (n === 1e6 ? 55 : 22), `${e} m²`, { a: n === 1e6 ? 'end' : 'start', c: bleu, s: 38 }))).join('') + [[100, '100'], [10000, '10,000'], [1e6, '1,000,000']].map(([v, t]) => T(Math.min(R.X(v), 690), 525, t, { s: 34 })).join('') + T(430, 580, 'grains (each step: × 10)', { c: gris, s: 32 });
}
{
  const Rl = repereLog(100, 1e6, 1, 1000, { z: { x: 130, y: 105, l: 600, h: 370 } });
  const pts = N.parcours.filter(([n]) => n >= 100).map(([n, k]) => Rl.p(n, Math.max(1, Math.abs((10000 * k) / n - 2000))));
  A['20-un-seul'] = titre('one throw: its error zigzags') + Rl.grille + Rl.axes + Ch(pts, rouge, 4) + Ch([Rl.p(100, 400), Rl.p(1e6, 4)], violet, 7) + T(Rl.X(9000), 150, 'usual error', { ...S, c: violet, s: 38 }) + T(Rl.X(9000), 200, 'this one throw', { ...S, c: rouge, s: 38 }) + [[1, '1 m²'], [10, '10 m²'], [100, '100 m²']].map(([v, t]) => T(120, Rl.Y(v) + 12, t, { ...G, s: 32 })).join('') + [[100, '100'], [10000, '10,000'], [1e6, '1,000,000']].map(([v, t]) => T(Math.min(Rl.X(v), 690), 525, t, { s: 34 })).join('') + T(430, 580, 'grains thrown so far', { c: gris, s: 32 });
}
A['21-combien'] = titre('try small, then choose n') + boite(40, 105, 720, 95, 'trial: 1,000 grains, s = 0.4024', bleu, ciel, 38) + Fl(400, 208, 400, 262, gris) + boite(40, 270, 720, 95, 'wanted: ± 20 m²', violet, lilas, 40) + Fl(400, 373, 400, 427, gris) + boite(40, 435, 720, 95, 'n = 155,514 grains', vert, menthe, 44) + T(400, 580, '(1.96 × 10,000 × 0.4024 / 20)², rounded up', { c: gris, s: 32 });
{
  const R = repere(0, 1, 0, 12, { x: 90, y: 105, l: 330, h: 370 });
  const g = (x) => x ** -0.75, a = 12 ** (-4 / 3);
  A['22-variance-infinie'] = titre('a spike that random draws miss', 42) + aire(R, g, a, 1, peche) + courbe(R, g, a, 1, rouge) + R.axes + T(420, 520, '1', { s: 34 }) + T(200, 250, 'x^(−3/4)', { ...S, c: rouge, s: 40 }) + T(255, 560, 'area: exactly 4', { c: vert, s: 40 }) + T(460, 170, '100 times', { ...S, s: 38 }) + T(460, 216, 'more draws:', { ...S, s: 38 }) + T(460, 280, 'median error', { ...S, c: rouge, s: 42 }) + T(460, 330, '÷ 3 only', { ...S, c: rouge, s: 42 }) + T(460, 415, '“95%” interval:', { ...S, s: 38 }) + T(460, 470, 'right in 64%', { ...S, c: rouge, s: 42 });
}
{
  const [t, v] = [terrain(40, 105, 330), terrain(430, 105, 330)], h = generateur(2026);
  const seul = Array.from({ length: 200 }, () => [100 * h(), 100 * h()]), tas = Array.from({ length: 10 }, () => [6 + 88 * h(), 6 + 88 * h()]);
  A['23-paquets'] = titre('grains that stick together') + t.svg + semer(t, seul, 4.5) + v.svg + tas.map(([x, y]) => Array.from({ length: 20 }, (_, i) => { const [a, b] = v.p(x, y), u = i * 2.4, q = 3.2 * Math.sqrt(i); return Pt(a + q * Math.cos(u), b + q * Math.sin(u), dansEtang(x, y) ? bleu : gris, 4); }).join('')).join('') + T(205, 485, 'one by one: 200 clues', { c: bleu, s: 34 }) + T(595, 485, 'in clumps: 10 clues', { c: rouge, s: 34 }) + T(400, 560, 'n counts independent throws', { s: 40 });
}

// --- Chapitre 5 ---
{
  const [t, v] = [terrain(40, 105, 330), terrain(430, 105, 330)], h = generateur(2026);
  A['24-grille'] = titre('10,000 points each (225 drawn)') + t.svg + semer(t, Array.from({ length: 225 }, (_, i) => [(100 * ((i % 15) + 0.5)) / 15, (100 * (Math.floor(i / 15) + 0.5)) / 15]), 5) + v.svg + semer(v, Array.from({ length: 225 }, () => [100 * h(), 100 * h()]), 5) + T(205, 485, 'grid: 4 m²', { c: vert, s: 44 }) + T(595, 485, 'random: 40 m²', { c: rouge, s: 44 }) + T(400, 560, 'usual error: here the grid wins', { s: 40 });
}
{
  const R = repereLog(1, 100, 0.001, 100, { lx: false, z: { x: 130, y: 105, l: 610, h: 370 } });
  const X = (d) => 130 + ((d - 1) / 11.6) * 610, l = N.dimension.filter((k) => k.d > 1);
  A['25-dimension'] = titre('relative error with 4,096 points') + [0.001, 0.01, 0.1, 1, 10, 100].map((v) => Lg(130, R.Y(v), 740, R.Y(v), clair, 3)).join('') + R.axes + Ch(l.map((k) => [X(k.d), R.Y(k.grille)]), vert, 7) + l.map((k) => Pt(X(k.d), R.Y(k.grille), vert, 12)).join('') + Ch(l.map((k) => [X(k.d), R.Y(k.hasard)]), bleu, 7) + l.map((k) => Pt(X(k.d), R.Y(k.hasard), bleu, 12)).join('') + T(X(4.6), R.Y(0.05), 'midpoint grid', { ...S, c: vert, s: 42 }) + T(X(2.2), R.Y(1.9), 'random', { ...S, c: bleu, s: 42 }) + [[0.01, '0.01%'], [1, '1%'], [100, '100%']].map(([v, t]) => T(118, R.Y(v) + 12, t, { ...G, s: 32 })).join('') + [2, 6, 12].map((d) => T(X(d), 522, `${d}`)).join('') + T(435, 580, 'dimension d', { c: gris, s: 34 });
}
{
  const X = (v) => 90 + ((v - 1960) / 190) * 620;
  A['26-modele'] = titre('a million grains on a wrong map') + Lg(60, 270, 740, 270, encre, 4) + Lg(X(1999 - 8), 270, X(1999 + 8), 270, bleu, 18) + T(X(1999), 215, '1,999 ± 8 m²', { c: bleu, s: 42 }) + Lg(X(2121.8), 235, X(2121.8), 305, vert, 9) + T(X(2121.8) + 30, 355, 'real: 2,122 m²', { c: vert, s: 40 }) + T(X(1999), 330, 'on the map', { c: bleu, s: 36 }) + boite(70, 410, 660, 85, 'the map says 100 m, it is 103 m', rouge, peche, 38) + T(400, 560, 'more grains will not fix it', { s: 40 });
}
A['27-choisir'] = titre('which one for me?') + [['1 to 3 variables, smooth', 'grid', vert, menthe], ['many variables', 'try Monte Carlo', bleu, ciel], ['many digits needed', 'not plain random', rouge, peche], ['a rare event', 'counts, not ± 0', violet, lilas]].map(([q, a, c, fo], i) => T(40, 148 + i * 110, q, { ...S, s: 34 }) + boite(460, 96 + i * 110, 305, 85, a, c, fo, 34)).join('') + T(400, 580, 'always: estimate ± margin, n, seed', { s: 36 });
if (A.rates17 !== 6) console.error(`carte 17 : ${A.rates17} ratés dessinés`);
delete A.rates17;
export default A;
