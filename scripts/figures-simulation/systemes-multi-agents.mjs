// Schémas de la leçon « Simuler une foule d’agents ». Les routes dessinées sortent du simulateur (mêmes règles, mêmes graines) ; les moyennes, du script de référence.
// Couleurs constantes : voiture qui roule en bleu, voiture arrêtée en rouge, formule ou équation en violet, seconde règle en vert.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, halo, cercle } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/systemes-multi-agents.json' with { type: 'json' };
import { avancer, depart, rouler } from '../../src/lib/simulateurs/lecons/systemes-multi-agents.ts';
import { generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

const A = {}, KM = 1000 / 7.5;
const titre = (t, s = 40) => T(400, 58, t, { s });
const bas = (t, c = encre, s = 36) => T(400, 575, t, { c, s });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const plein = (pts, c, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}" opacity="${o}"/>`;
const mille = (v) => v.toLocaleString('en');
/** Route droite de n cellules, cases de côté k ; voitures : [cellule, couleur]. */
const cases = (x, y, n, k, voitures = [], fond = '#f1f5fb') =>
  suite(0, n - 1, n - 1, (i) => `<rect x="${r(x + i * k)}" y="${r(y)}" width="${r(k)}" height="${r(k)}" fill="${fond}" stroke="${clair}" stroke-width="3"/>`).join('') +
  voitures.map(([i, c]) => `<rect x="${r(x + i * k + k * 0.12)}" y="${r(y + k * 0.2)}" width="${r(k * 0.76)}" height="${r(k * 0.6)}" rx="${r(k * 0.18)}" fill="${c}"/>`).join('');
const couleur = (v) => (v === 0 ? rouge : bleu);
/** Carte place-temps : un petit trait par voiture arrêtée, et quelques trajets. */
function carte(film, R, { L = 400, trajets = 8, pas = 2 } = {}) {
  const N = film[0].x.length, km = 0.0075, sortie = [];
  for (let k = 0; k < trajets; k++) {
    const i = Math.floor((k * N) / trajets);
    let l = [];
    film.forEach((e, t) => {
      const x = e.x[i] * km;
      if (l.length && x < l.at(-1)[2]) { if (l.length > 1) sortie.push(Ch(l.map((p) => [p[0], p[1]]), bleu, 3)); l = []; }
      l.push([...R.p(x, t), x]);
    });
    if (l.length > 1) sortie.push(Ch(l.map((p) => [p[0], p[1]]), bleu, 3));
  }
  const w = Math.max(3, (R.X(km) - R.X(0)) * 1.6), h = Math.abs(R.Y(pas) - R.Y(0)) + 0.5;
  const d = film.flatMap((e, t) => (t % pas || t + pas > film.length ? [] : e.x.flatMap((x, i) => (e.v[i] === 0 ? [`M${r(R.X(x * km))} ${r(R.Y(t))}v${r(-h)}`] : [])))).join('');
  return sortie.join('') + (d && `<path d="${d}" stroke="${rouge}" stroke-width="${r(w)}" fill="none"/>`);
}

A['01-agent'] = titre('one agent: a state and a rule') + cases(130, 100, 9, 60, [[2, bleu], [6, bleu]]) + Fl(310, 178, 250, 235, encre, 5) + Bx(40, 245, 340, 220, ciel, bleu) + Bx(420, 245, 340, 220, menthe, vert) + T(210, 298, 'its state', { c: bleu, s: 40 }) + lot([[210, 365, 'place: cell 2'], [210, 420, 'speed: 3']], { s: 38 }) + T(590, 298, 'its rule', { c: vert, s: 40 }) + lot([[590, 365, 'what it sees'], [590, 420, '→ what it does']], { s: 38 }) + bas('a crowd = many agents, same rule', encre, 38);
{
  const x = 60, k = 57;
  A['02-locale'] = titre('each car sees one thing') + cases(x, 240, 12, k, [[0, clair], [3, bleu], [7, bleu], [9, clair], [11, clair]]) + Bx(x + 4 * k, 234, 3 * k, k + 12, 'none', vert, 8) + T(x + 5.5 * k, 210, 'd = 3 empty cells', { c: vert, s: 40 }) + Fl(x + 3.5 * k, 380, x + 3.5 * k, 312, bleu, 6) + T(x + 3.5 * k, 425, 'this car', { c: bleu, s: 38 }) + T(x + 9.6 * k, 360, 'not seen', { c: gris, s: 36 }) + bas('nobody sees the whole road', encre, 40);
}
{
  const L = [['1  accelerate', '2 → 3'], ['2  brake: at most d', '3 → 3'], ['3  slow down, by chance', '3 → 2'], ['4  move', '2 cells']];
  A['03-regles'] = titre('four rules, always in this order') + L.map(([a, b], i) => Bx(40, 95 + 105 * i, 720, 88, i === 2 ? peche : ciel, i === 2 ? rouge : bleu)).join('') + lot(L.map(([a], i) => [65, 152 + 105 * i, a]), { a: 'start', s: 40 }) + lot(L.map(([, b], i) => [735, 152 + 105 * i, b]), { a: 'end', s: 42, c: violet }) + bas('car A: speed 2, d = 3, bad luck');
}
A['04-unites'] = titre('from cells to a real road') + cases(80, 105, 8, 80, [[1, bleu], [6, bleu]]) + Lg(320, 210, 400, 210, vert, 6) + Lg(320, 198, 320, 222, vert, 6) + Lg(400, 198, 400, 222, vert, 6) + T(360, 262, '1 cell = 7.5 m', { c: vert, s: 40 }) + lot([[60, 345, '1 step = 1 second'], [60, 405, 'speed 1 = 27 km/h'], [60, 465, 'speed 5 = 135 km/h']], { a: 'start', s: 42 }) + bas('a full road: 133 cars per km', rouge, 40);
{
  const h = generateur(2026), v = [];
  let a = 5;
  for (let t = 0; t < 40; t++) { a = Math.min(a + 1, 5) - (h() < 0.3 ? 1 : 0); v.push(a); }
  const R = repere(0, 40, 3, 5.4, { x: 110, y: 100, l: 630, h: 350 });
  A['05-ralentir'] = titre('one car alone, p = 30%') + R.axes + [4, 5].map((y) => Lg(R.X(0), R.Y(y), R.X(40), R.Y(y), clair, 3)).join('') + Ch(v.flatMap((y, t) => [R.p(t, y), R.p(t + 1, y)]), bleu, 6) + Lg(R.X(0), R.Y(4.7), R.X(40), R.Y(4.7), violet, 5, '14 12') + lot([[95, R.Y(4) + 11, '4'], [95, R.Y(5) + 11, '5']], { a: 'end', s: 36 }) + lot([0, 20, 40].map((t) => [R.X(t), 490, `${t}`])) + T(425, 527, 'time (s)', { c: gris, s: 32 }) + T(425, R.Y(3.45), 'long-run mean: 4.7 cells/s', { c: violet, s: 38 }) + bas('127 km/h instead of 135', violet, 38) + T(120, 90, 'speed (cells/s)', { a: 'start', c: gris, s: 32 });
}
{
  let e = depart(5, 20);
  e = { x: [0, 1, 2, 7, 13], v: [0, 0, 0, 3, 4] };
  const film = [e];
  for (let t = 0; t < 5; t++) film.push((e = avancer(e, 0, () => 1, 20)));
  A['06-automate'] = titre('a cellular automaton, here p = 0') + film.map((s, t) => cases(120, 100 + 66 * t, 20, 32, s.x.map((x, i) => [x, couleur(s.v[i])]))).join('') + lot(film.map((_, t) => [100, 128 + 66 * t, `${t} s`]), { a: 'end' }) + lot([[270, 525, 'moving'], [560, 525, 'stopped']], { s: 36 }) + `<rect x="160" y="504" width="34" height="24" rx="6" fill="${bleu}"/><rect x="440" y="504" width="34" height="24" rx="6" fill="${rouge}"/>` + bas('the last cell leads back to the first');
}
{
  const k = 56, x = 64;
  const rang = (y, l) => cases(x, y, 12, k, l.map(([i]) => [i, bleu])) + `<text font-size="32" fill="#fff" text-anchor="middle" font-weight="700">${l.map(([i, n]) => `<tspan x="${r(x + (i + 0.5) * k)}" y="${y + 39}">${n}</tspan>`).join('')}</text>`;
  A['07-photo'] = titre('same rules, two ways to update') + rang(100, [[0, 'A'], [4, 'B'], [6, 'C']]) + T(400, 205, 'before', { s: 34, c: gris }) + rang(275, [[2, 'A'], [5, 'B'], [8, 'C']]) + T(400, 260, 'all together, from one photo', { s: 36, c: violet }) + rang(425, [[2, 'A'], [7, 'B'], [8, 'C']]) + T(400, 410, 'one by one, C first', { s: 36, c: vert }) + bas('B ends in cell 5, or in cell 7', encre, 40);
}
{
  const l = [[2790, 'photo, rear car first', violet], [2790, 'photo, front car first', violet], [2821, 'live, rear car first', vert], [4050, 'live, front car first', vert]];
  A['08-ordre'] = titre('30 cars per km, no randomness') + l.map(([q, n, c], i) => Bx(40, 128 + 100 * i, (q / 4050) * 560, 42, c, 'none', 8)).join('') + lot(l.map(([, n], i) => [40, 118 + 100 * i, n]), { a: 'start', s: 34 }) + lot(l.map(([q], i) => [55 + (q / 4050) * 560, 162 + 100 * i, mille(q)]), { a: 'start', s: 38 }) + T(400, 520, 'flow (cars per hour)', { c: gris, s: 34 }) + bas('the update order is a hypothesis', rouge, 40);
}
A['09-debit'] = titre('three measures of the same road') + cases(80, 110, 16, 40, [[0, bleu], [3, bleu], [7, bleu], [10, bleu], [14, bleu]]) + Lg(560, 90, 560, 172, rouge, 7) + T(560, 210, 'counter', { c: rouge, s: 34 }) + [['density ρ', 'cars per cell', bleu, ciel], ['flow q', 'cars passing per second', rouge, peche], ['mean speed', 'q / ρ, cells per second', violet, lilas]].map(([a, b, c, f], i) => Bx(40, 235 + 98 * i, 720, 82, f, c) + T(65, 288 + 98 * i, a, { a: 'start', c, s: 38 }) + T(735, 288 + 98 * i, b, { a: 'end', s: 34 })).join('') + bas('here: 5 cars, 16 cells, ρ = 0.31');
{
  const R = repere(0, 1, 0, 1, { x: 110, y: 100, l: 630, h: 350 });
  const l = [[0.075, 0.375], [0.15, 0.75], [0.225, 0.775], [0.3, 0.7], [0.5, 0.5]];
  A['10-exact'] = titre('no randomness: the exact flow') + R.axes + Ch([R.p(0, 0), R.p(1 / 6, 5 / 6), R.p(1, 0)], violet, 7) + l.map(([a, b]) => Pt(...R.p(a, b), bleu, 13)).join('') + lot([0, 0.5, 1].map((v) => [R.X(v), 490, `${v}`])) + lot([[95, R.Y(0) + 5, '0'], [95, R.Y(1) + 11, '1']], { a: 'end' }) + T(425, 530, 'density ρ (cars per cell)', { c: gris, s: 32 }) + T(125, 92, 'flow q (cars per second)', { a: 'start', c: gris, s: 32 }) + T(R.X(0.21), R.Y(0.87), 'top: ρ = 1/6, 22 cars per km', { a: 'start', c: violet, s: 32 }) + T(R.X(0.62), R.Y(0.5), 'q = 1 − ρ', { a: 'start', c: violet, s: 38 }) + T(R.X(0.13), R.Y(0.1), 'q = 5ρ', { a: 'start', c: violet, s: 38 }) + bas('dots: the program, after 1,000 s', bleu);
}
{
  const film = (N) => { let e = { x: Array.from({ length: N }, (_, i) => 110 + i), v: Array(N).fill(0) }; const s = [e]; for (let t = 0; t < 120; t++) s.push((e = avancer(e, 0, () => 1))); return s; };
  const R1 = repere(0, 3, 0, 120, { x: 80, y: 150, l: 300, h: 300 }), R2 = repere(0, 3, 0, 120, { x: 450, y: 150, l: 300, h: 300 });
  A['11-bouchon'] = titre('start in a jam, no randomness') + R1.axes + R2.axes + carte(film(60), R1, { trajets: 5 }) + carte(film(90), R2, { trajets: 5 }) + T(230, 137, '20 cars per km', { s: 34 }) + T(600, 137, '30 cars per km', { s: 34 }) + lot([[68, 161, '120'], [68, 455, '0']], { a: 'end', s: 28 }) + lot([[230, 492, 'place, 3 km'], [600, 492, 'place, 3 km']], { c: gris, s: 32 }) + T(20, 95, 'time (s)', { a: 'start', c: gris, s: 28 }) + lot([[230, 540, 'the jam dissolves'], [600, 540, 'the jam stays']], { c: rouge, s: 34 }) + T(400, 588, 'red: stopped cars', { c: rouge, s: 32 });
}
{
  const C = cercle(400, 300, 195), n = 24;
  A['12-essai'] = titre('3 km, no obstacle, no accident') + `<circle cx="400" cy="300" r="195" fill="none" stroke="${clair}" stroke-width="56"/>` + suite(0, n - 1, n - 1, (i) => { const u = (2 * Math.PI * i) / n, [x, y] = C.p(u); return `<rect x="${r(x - 14)}" y="${r(y - 9)}" width="28" height="18" rx="6" fill="${bleu}" transform="rotate(${r(90 - (u * 180) / Math.PI)} ${r(x)} ${r(y)})"/>`; }).join('') + C.arcFleche(0.6, 1.5, 130, encre, 6) + lot([[400, 300, 'how many cars'], [400, 348, 'before a jam?']], { s: 38, c: rouge }) + bas('cars start evenly spaced, already moving', encre, 34);
}
{
  const R = repere(0, 80, 0, 3200, { x: 120, y: 100, l: 620, h: 350 }), l = python.A.map(([d, q]) => [d * KM, q]);
  A['13-diagramme'] = titre('the fundamental diagram') + R.axes + Ch([R.p(0, 0), R.p(KM / 6, 3000), R.p(80, 3600 * (1 - 80 / KM))], violet, 6, '16 12') + Ch([R.p(0, 0), ...l.map((p) => R.p(...p))], bleu, 6) + l.map((p) => Pt(...R.p(...p), bleu, 9)).join('') + lot([0, 20, 40, 60, 80].map((v) => [R.X(v), 488, `${v}`])) + lot([0, 1000, 2000, 3000].map((v) => [108, R.Y(v) + 11, mille(v)]), { a: 'end', s: 30 }) + T(430, 527, 'cars per km', { c: gris, s: 32 }) + T(135, 95, 'cars per hour', { a: 'start', c: gris, s: 32 }) + T(R.X(43), R.Y(2640), 'p = 0, exact', { a: 'start', c: violet, s: 36 }) + T(R.X(16), R.Y(620), 'p = 30%, simulated', { a: 'start', c: bleu, s: 36 }) + bas('top: about 1,700 per hour, near 14 cars per km', bleu, 34);
}
{
  const F = rouler(60, 0.3, 2026, 60), k = 15.5, n = 45;
  const temps = [26, 28, 30, 32, 34, 36, 38, 40, 42];
  A['14-naissance'] = titre('a jam is born, second by second') + temps.map((t, j) => cases(90, 95 + 44 * j, n, k, F[t - 1].x.flatMap((x, i) => { const c = (x - 392 + 400) % 400; return c < n ? [[c, couleur(F[t - 1].v[i])]] : []; }), '#fff')).join('') + lot(temps.filter((_, j) => j % 2 === 0).map((t, j) => [80, 112 + 88 * j, `${t} s`]), { a: 'end', s: 28 }) + Fl(300, 512, 500, 512, bleu, 6) + T(520, 523, 'direction of travel', { a: 'start', c: bleu, s: 28 }) + T(90, 523, 'red: stopped', { a: 'start', c: rouge, s: 28 }) + bas('at 38 s: three stopped cars in a row', rouge);
}
{
  const R = repere(0, 3, 0, 120, { x: 90, y: 100, l: 480, h: 370 }), F = rouler(60, 0.3, 2026, 720).slice(600);
  A['15-recule'] = titre('the cars go forward, the jam goes back') + R.axes + carte(F, R) + lot([0, 1, 2, 3].map((v) => [R.X(v), 508, `${v}`])) + lot([0, 60, 120].map((v) => [78, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(330, 545, 'place on the road (km)', { c: gris, s: 32 }) + T(105, 92, 'time (s)', { a: 'start', c: gris, s: 30 }) + Fl(600, 215, 770, 215, bleu, 8) + T(685, 185, 'each car', { c: bleu, s: 34 }) + Fl(770, 345, 600, 345, rouge, 8) + T(685, 315, 'the jam', { c: rouge, s: 34 }) + T(685, 395, '14 km/h', { c: rouge, s: 38 }) + T(400, 590, '20 cars per km, p = 30%', { s: 32 });
}
{
  const l = (y, e, c, t, f) => Bx(300, y, 200, 90, peche, rouge) + suite(0, 3, 3, (i) => `<rect x="${r(315 + i * 44)}" y="${y + 32}" width="36" height="26" rx="7" fill="${rouge}"/>`).join('') + `<path d="M50 ${y + 45}H262" stroke="${c}" stroke-width="${e}"/>` + plein([[292, y + 45], [258, y + 45 - 8 - e], [258, y + 45 + 8 + e]], c) + Fl(510, y + 45, 750, y + 45, bleu, 12) + T(165, y + 12, t, { c, s: 36 }) + T(635, y + 12, '1,700 out', { c: bleu, s: 36 }) + T(400, y + 140, f, { s: 38 });
  A['16-survivre'] = titre('cars per hour, in and out of a jam', 38) + T(400, 118, 'at 10 cars per km', { c: gris, s: 34 })  + l(140, 8, vert, '1,260 in', 'fewer in than out: it melts') + T(400, 338, 'at 20 cars per km', { c: gris, s: 34 }) + l(360, 20, rouge, '2,540 in', 'more in than out: it grows') + bas('free-flow arrivals, p = 30%', encre, 34);
}
A['17-emergence'] = titre('written in the rules, or measured?') + Bx(40, 95, 720, 170, ciel, bleu) + T(400, 145, 'in the rules, car by car', { c: bleu, s: 38 }) + lot([[400, 195, 'place, speed, empty cells ahead'], [400, 240, 'no word about a jam']], { s: 36 }) + Fl(400, 275, 400, 330, encre, 7) + Bx(40, 340, 720, 170, peche, rouge) + T(400, 390, 'measured on the whole road', { c: rouge, s: 38 }) + lot([[400, 440, '18.5% of cars stopped'], [400, 485, 'jam speed: about −14 km/h']], { s: 36 }) + bas('at 20 cars per km, p = 30%', encre, 36);
A['18-continuite'] = titre('no car appears, none disappears') + Bx(250, 170, 300, 170, ciel, bleu, 8) + T(400, 240, '1 km of road', { s: 38 }) + T(400, 295, '+300 cars per hour', { c: rouge, s: 32 }) + Fl(50, 255, 240, 255, bleu, 12) + Fl(560, 255, 750, 255, bleu, 9) + T(140, 215, '1,600', { s: 40, c: bleu }) + T(660, 215, '1,300', { s: 40, c: bleu }) + T(140, 320, 'cars/h in', { s: 34, c: gris }) + T(660, 320, 'cars/h out', { s: 34, c: gris }) + T(400, 430, 'more in than out: the density rises', { s: 38 }) + T(400, 490, '∂ρ/∂t + ∂q/∂x = 0', { c: violet, s: 46 }) + bas('the same balance as for air in a duct');
{
  const R = repere(0, 140, 0, 2000, { x: 120, y: 100, l: 620, h: 350 });
  A['19-choc'] = titre('jam speed: a rough prediction') + R.axes + Ch([R.p(0, 0), ...python.A.map(([d, q]) => R.p(d * KM, q)), R.p(KM, 0)], clair, 9) + Lg(...R.p(14, 1700), ...R.p(KM, 0), violet, 7) + Pt(...R.p(14, 1700), bleu, 14) + Pt(...R.p(KM, 0), rouge, 14) + T(R.X(20), R.Y(1790), 'outside: maximum flow, about 1,700', { a: 'start', c: bleu, s: 28 }) + T(R.X(97), R.Y(110), 'inside: assumed full', { a: 'end', c: rouge, s: 32 }) + T(R.X(82), R.Y(1000), 'slope: −14 km/h', { a: 'start', c: violet, s: 38 }) + lot([0, 50, 100].map((v) => [R.X(v), 488, `${v}`])) + lot([0, 1000, 2000].map((v) => [108, R.Y(v) + 11, mille(v)]), { a: 'end', s: 30 }) + T(430, 527, 'cars per km', { c: gris, s: 32 }) + T(135, 92, 'cars per hour', { a: 'start', c: gris, s: 32 }) + bas('grey: flow simulated with p = 30%', gris);
}
{
  const R = repere(0, 180, 0, 75, { x: 100, y: 100, l: 640, h: 350 }), B = python.barriere;
  A['20-barriere'] = titre('a barrier closes: how long is the queue?', 36) + R.axes + Lg(...R.p(0, 0), ...R.p(180, B.at(-1)[5]), violet, 7) + B.map(([t, m, , a, b]) => Lg(R.X(t), R.Y(a), R.X(t), R.Y(b), bleu, 6) + Lg(R.X(t) - 10, R.Y(a), R.X(t) + 10, R.Y(a), bleu, 6) + Lg(R.X(t) - 10, R.Y(b), R.X(t) + 10, R.Y(b), bleu, 6) + Pt(...R.p(t, m), bleu, 10)).join('') + lot([0, 60, 120, 180].map((v) => [R.X(v), 488, `${v}`])) + lot([0, 25, 50, 75].map((v) => [88, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 527, 'time after closing (s)', { c: gris, s: 32 }) + T(115, 95, 'stopped cars', { a: 'start', c: gris, s: 32 }) + T(R.X(10), R.Y(58), 'equation', { a: 'start', c: violet, s: 38 }) + T(R.X(80), R.Y(14), '200 roads of agents', { a: 'start', c: bleu, s: 36 }) + bas('bars: 95% of the roads');
}
{
  const e = rouler(60, 0.3, 2026, 720).at(-1), n = 12, dens = suite(0, n - 1, n - 1, (k) => e.x.filter((x) => Math.floor((x * n) / 400) === k).length * 4);
  const R = repere(0, 3, 0, 100, { x: 100, y: 100, l: 640, h: 350 });
  A['21-uniforme'] = titre('same mean density, after 12 minutes') + dens.map((d, k) => (d ? `<rect x="${r(R.X(k / 4) + 4)}" y="${r(R.Y(d))}" width="${r(R.X(0.25) - R.X(0) - 8)}" height="${r(R.Y(0) - R.Y(d))}" fill="${d > 40 ? rouge : bleu}" opacity="0.75"/>` : '')).join('') + R.axes + Lg(R.X(0), R.Y(20), R.X(3), R.Y(20), violet, 7) + lot([0, 1, 2, 3].map((v) => [R.X(v), 488, `${v}`])) + lot([0, 50, 100].map((v) => [88, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 527, 'place on the road (km)', { c: gris, s: 32 }) + T(115, 95, 'cars per km', { a: 'start', c: gris, s: 32 }) + T(R.X(0.06), R.Y(42), 'equation: 20 everywhere', { a: 'start', c: violet, s: 34 }) + T(R.X(0.06), R.Y(74), 'agents: a jam', { a: 'start', c: rouge, s: 34 }) + bas('the equation never starts a jam by itself', violet, 34);
}
{
  const R = repere(0, 30, 0, 90, { x: 100, y: 100, l: 640, h: 350 }), [a, b] = python.courbes, l = (c) => c.map((v, i) => R.p((i + 1) / 2, v));
  A['22-transitoire'] = titre('two starts, the same density') + plein([R.p(0, 0), R.p(1000 / 60, 0), R.p(1000 / 60, 90), R.p(0, 90)], '#eef1f6') + R.axes + Ch(l(b), rouge, 6) + Ch(l(a), bleu, 6) + lot([0, 10, 20, 30].map((v) => [R.X(v), 488, `${v}`])) + lot([0, 50].map((v) => [88, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 527, 'time (minutes)', { c: gris, s: 32 }) + T(115, 92, 'stopped cars (%)', { a: 'start', c: gris, s: 32 }) + T(R.X(3.6), R.Y(55), 'one big jam', { a: 'start', c: rouge, s: 36 }) + T(R.X(2), R.Y(6), 'evenly spaced', { a: 'start', c: bleu, s: 34 }) + T(R.X(8.6), R.Y(80), 'thrown away', { c: gris, s: 34 }) + T(R.X(23.4), R.Y(80), 'kept', { c: encre, s: 34 }) + bas('20 roads, 20 cars per km, p = 30%', encre, 34);
}
{
  const X = (v) => 90 + ((v - 16) / 5) * 620, [m] = python.routes;
  const bar = (a, b, y, c) => Lg(X(a), y, X(b), y, c, 9) + Lg(X(a), y - 16, X(a), y + 16, c, 6) + Lg(X(b), y - 16, X(b), y + 16, c, 6);
  const tas = {};
  A['23-repeter'] = titre('20 roads, 20 answers') + m.map((v) => { const c = Math.round(v * 5); tas[c] = (tas[c] ?? 0) + 1; return Pt(X(v), 255 - 25 * tas[c], bleu, 11); }).join('') + T(400, 105, 'share of stopped cars, one dot per road', { c: bleu, s: 34 }) + Lg(X(16), 270, X(21), 270, gris, 4) + lot([16, 17, 18, 19, 20, 21].map((v) => [X(v), 310, `${v}`])) + bar(17.9 - 0.19, 17.9 + 0.19, 385, rouge) + T(X(18.25), 397, '1,000 s of one road', { a: 'start', c: rouge, s: 34 }) + bar(18.5 - 0.47, 18.5 + 0.47, 470, vert) + T(X(19.15), 482, '20 roads', { a: 'start', c: vert, s: 36 }) + T(400, 535, '% of cars stopped, 95% margins', { c: gris, s: 32 }) + bas('one road: a margin far too narrow', rouge);
}
{
  const R = repere(0, 21, 0, 25, { x: 100, y: 100, l: 640, h: 360 }), [a, b] = python.routes;
  A['24-regle'] = titre('a rule changed, or just luck?') + R.axes + a.map((v, i) => Lg(...R.p(i + 1, v), ...R.p(i + 1, b[i]), clair, 5) + Pt(...R.p(i + 1, v), bleu, 11) + Pt(...R.p(i + 1, b[i]), vert, 11)).join('') + lot([0, 10, 20].map((v) => [88, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 505, '20 pairs of roads, same draws', { c: gris, s: 32 }) + T(115, 95, 'stopped cars (%)', { a: 'start', c: gris, s: 32 }) + T(420, R.Y(22.4), 'speed limit 135 km/h', { c: bleu, s: 34 }) + T(420, R.Y(3.6), 'speed limit 108 km/h', { c: vert, s: 34 }) + bas('difference: −9.4 ± 0.4 points (95%)', encre, 38);
}
{
  const B = python.B.filter(([d]) => d !== 0.1125), An = B.map(([d]) => python.A.find(([e]) => e === d));
  const panneau = (x, t, k, max, f) => Lg(x, 400, x + 330, 400, gris, 4) + T(x + 165, 120, t, { s: 36 }) + B.map((l, i) => { const h = (v) => (v / max) * 215, X = x + 14 + i * 80; return Bx(X, 400 - h(An[i][k]), 30, h(An[i][k]), bleu, 'none', 3) + Bx(X + 33, 400 - h(l[k]), 30, h(l[k]), vert, 'none', 3); }).join('') + lot(B.map(([d], i) => [x + 45 + i * 80, 440, `${Math.round(d * KM)}`]));
  A['25-calibrer'] = titre('two rules, one flow curve') + panneau(40, 'flow: within 3%', 1, 1700) + panneau(430, 'stopped: far apart', 2, 70) + T(400, 480, 'cars per km', { c: gris, s: 32 }) + lot([[210, 527, 'rule A']], { c: bleu, s: 36 }) + lot([[590, 527, 'rule B']], { c: vert, s: 36 }) + bas('a good fit does not choose the rule', rouge);
}
{
  const C = cercle(230, 300, 165), n = 22;
  // Position dessinée : cinq voitures serrées, les autres régulières (schéma, pas un relevé).
  const u = Array.from({ length: n }, (_, i) => (i < 5 ? 0.9 + i * 0.2 : 1.7 + ((i - 4) * (2 * Math.PI - 0.8)) / 18));
  A['26-anneau'] = titre('a real test: 22 cars, 230 m') + `<circle cx="230" cy="300" r="165" fill="none" stroke="${clair}" stroke-width="46"/>` + u.map((a, i) => { const [x, y] = C.p(a); return `<rect x="${r(x - 14)}" y="${r(y - 9)}" width="28" height="18" rx="6" fill="${i < 5 ? rouge : bleu}" transform="rotate(${r(90 - (a * 180) / Math.PI)} ${r(x)} ${r(y)})"/>`; }).join('') + lot([[230, 295, 'no obstacle'], [230, 337, 'yet a jam']], { s: 34 }) + T(610, 130, 'real cars', { c: bleu, s: 40 }) + lot([[610, 180, 'start: about 30 km/h'], [610, 225, 'jam: about −20 km/h']], { s: 32 }) + T(610, 325, 'our model', { c: violet, s: 40 }) + lot([[610, 375, 'at most 11 km/h'], [610, 420, 'jam: about −14 km/h']], { s: 32 }) + T(230, 525, 'drawing, not a photo', { c: gris, s: 28 }) + bas('same phenomenon, other numbers', encre, 38);
}
{
  const b = (y, t, c, f) => Bx(60, y, 680, 82, f, c) + T(400, y + 54, t, { c, s: 38 });
  A['27-reponse'] = titre('a jam without an accident') + b(90, 'many cars, short gaps', bleu, ciel) + Fl(400, 175, 400, 208, encre, 6) + b(212, 'one small slowdown', bleu, ciel) + Fl(400, 297, 400, 330, encre, 6) + b(334, 'the next car must brake too', rouge, peche) + Fl(400, 419, 400, 452, encre, 6) + b(456, 'more cars join than leave: a jam', rouge, peche) + bas('fewer cars: the slowdown fades', vert, 38);
}
export default A;
