import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche, doubleFleche, r } from './outils.mjs';
import { CODE, ETIQUETTE, OUVERTURES } from '../../src/lib/simulateurs/lecons/imagerie-computationnelle.ts';

// Couleurs : vérité en vert, mesures en sombre, calcul en bleu, erreur ou perte en rouge, plaque percée en violet.
const py = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/imagerie-computationnelle.json', import.meta.url), 'utf8'));
const S = {}, D = { a: 'start' }, Dd = py.dessins;
const titre = (t, s = 38) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 572, o = {}) => T(400, y, t, { s, ...o });
const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const lettre = (z) => LETTRES[Math.round(Math.min(1, Math.max(0, z)) * 51)];

/** Image carrée décrite par une lettre par pixel (A noir, z blanc) ; les cases voisines égales forment un seul rectangle. */
function photo(x0, y0, l, image, bord = encre, e = 3) {
  const v = [...image].map((c) => LETTRES[Math.min(51, Math.round(LETTRES.indexOf(c) / 3) * 3)]);
  const N = Math.sqrt(v.length), k = l / N, par = new Map(), p = (n) => Math.round(n * 100) / 100;
  for (let i = 0; i < N; i++) for (let j = 0; j < N;) {
    const c = v[i * N + j];
    let f = j;
    while (f < N && v[i * N + f] === c) f++;
    par.set(c, `${par.get(c) ?? ''}M${p(x0 + j * k)} ${p(y0 + i * k)}h${p((f - j) * k)}v${p(k)}h${-p((f - j) * k)}z`);
    j = f;
  }
  return `<g shape-rendering="crispEdges">${[...par].map(([c, d]) => { const g = LETTRES.indexOf(c) * 5; return `<path d="${d}" fill="rgb(${g},${g},${g})"/>`; }).join('')}</g>` + Bx(x0 - 2, y0 - 2, l + 4, l + 4, 'none', bord, 2).replace('stroke-width="4"', `stroke-width="${e}"`);
}
/** Ouverture de 11 × 11 cases : cases ouvertes en couleur sur un disque sombre. */
function plaque(x, y, l, lignes, c = violet) {
  const k = l / 11;
  let d = '';
  lignes.forEach((v, i) => [...v].forEach((q, j) => { if (q === '1') d += `M${r(x + j * k)} ${r(y + i * k)}h${r(k)}v${r(k)}h${r(-k)}z`; }));
  return `<circle cx="${r(x + l / 2)}" cy="${r(y + l / 2)}" r="${r(l / 2 + 9)}" fill="${encre}"/><path d="${d}" fill="${c === violet ? '#d9b8f0' : '#fff'}" shape-rendering="crispEdges"/>`;
}
const vraie = [...ETIQUETTE].map(lettre).join('');
const [GRAND, PETIT] = OUVERTURES;
/** Plusieurs étiquettes de même rôle dans un seul élément de texte. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
/** Caméra vue de dessus, tournée de `a` degrés (0 : elle regarde vers le haut). */
const cam = (x, y, a = 0, c = encre) => `<g transform="translate(${r(x)} ${r(y)}) rotate(${r(a)})"><rect x="-24" y="-4" width="48" height="36" rx="6" fill="${c}"/><path d="M-9 -4L-16 -20H16L9 -4Z" fill="${c}"/></g>`;
const barre = (x, y0, h, l, c, f) => Bx(x, y0 - h, l, h, f, c, 4);

S['01-situation'] = titre('this label is out of focus') + photo(40, 100, 350, Dd['photo-plein']) + T(215, 498, 'what the camera sees', { s: 32 })
  + boite(440, 130, 320, 120, 'a better lens?', encre, '#f1f5fb', 36) + T(600, 296, 'or', { s: 34, c: gris }) + boite(440, 330, 320, 120, 'a plate + maths?', violet, lilas, 36) + bas('design the camera with its calculation?', 36, 562, { c: bleu });

S['02-direct'] = titre('write the forward model first') + photo(40, 130, 200, vraie, vert, 5) + Fl(252, 230, 292, 230) + boite(300, 170, 200, 120, 'blur A', violet, lilas, 40) + Fl(508, 230, 548, 230) + photo(560, 130, 200, Dd['photo-plein'])
  + T(140, 372, 'wanted: x', { s: 34, c: vert }) + T(400, 372, 'known: A', { s: 34, c: violet }) + T(660, 372, 'measured: y', { s: 34 }) + boite(110, 420, 580, 90, 'lost: some fine details', rouge, peche, 36) + bas('y = A(x) + noise', 38, 566);

{ // deux vues
  const x = (X) => 330 + X * 1.2, y = (Z) => 500 - Z * 0.4, O = [[x(0), y(0)], [x(100), y(0)]], P = [x(50), y(500)], Q = [x(50), y(1000)];
  S['03-deux-vues'] = titre('two views fix the depth') + O.map((o) => Lg(...o, ...Q, clair, 5) + Lg(...o, ...P, bleu, 6)).join('') + cam(...O[0]) + cam(...O[1]) + Pt(...P, vert, 13) + Pt(...Q, gris, 13)
    + T(425, y(500) + 10, '500 mm: gap 160 pixels', { ...D, s: 32, c: vert }) + T(425, y(1000) + 10, '1,000 mm: gap 80 pixels', { ...D, s: 32, c: gris }) + T(270, 512, 'view 1', { s: 32, a: 'end' }) + T(510, 512, 'view 2', { ...D, s: 32 }) + bas('cameras 100 mm apart, focal length 800 pixels', 32, 576);
}
{ // pose
  const R = repere(0, 1, 0, 25, { x: 90, y: 110, l: 620, h: 340 });
  S['04-pose'] = titre('which mistake costs more?') + Lg(90, 450, 710, 450, gris, 4) + barre(170, 450, 450 - R.Y(3.1), 170, bleu, ciel) + barre(460, 450, 450 - R.Y(23), 170, rouge, peche) + T(255, R.Y(3.1) - 18, '3 mm', { s: 42, c: bleu }) + T(545, R.Y(23) - 14, '23 mm', { s: 42, c: rouge })
    + T(255, 494, '1 pixel', { s: 34, c: bleu }) + T(545, 494, 'camera turned by 0.5°', { s: 34, c: rouge }) + bas('depth error at 500 mm', 36, 562);
}
{ // reprojection
  const P = [430, 150], C = [[130, 440, 32], [400, 470, 0], [670, 440, -32]];
  const mur = C.map(([x, y]) => { const u = Math.atan2(P[1] - y, P[0] - x), m = [x + 90 * Math.cos(u), y + 90 * Math.sin(u)], n = [-Math.sin(u), Math.cos(u)]; return { m, n }; });
  S['05-reprojection'] = titre('compare each photo with the prediction', 36) + C.map(([x, y]) => Lg(x, y, ...P, clair, 5)).join('') + mur.map(({ m, n }) => Lg(m[0] - 62 * n[0], m[1] - 62 * n[1], m[0] + 62 * n[0], m[1] + 62 * n[1], gris, 5)).join('') + C.map(([x, y, a]) => cam(x, y + 12, a)).join('')
    + mur.map(({ m, n }, i) => { const k = [30, -26, 34][i]; return Lg(...m, m[0] + k * n[0], m[1] + k * n[1], rouge, 8) + Pt(...m, bleu, 11) + Pt(m[0] + k * n[0], m[1] + k * n[1], encre, 11); }).join('') + Pt(...P, bleu, 15)
    + T(456, 142, 'estimated point', { ...D, s: 34, c: bleu }) + Pt(70, 548, encre) + T(92, 559, 'seen', { ...D, s: 32 }) + Pt(230, 548, bleu) + T(252, 559, 'predicted', { ...D, s: 32, c: bleu }) + Lg(466, 548, 506, 548, rouge, 8) + T(520, 559, 'gap to reduce', { ...D, s: 32, c: rouge });
}
S['06-compter'] = titre('count before you calculate') + boite(50, 110, 330, 130, '6 cameras × 6', bleu, ciel, 38) + boite(420, 110, 330, 130, '30 points × 3', vert, menthe, 38) + T(215, 282, '3 turns, 3 shifts', { s: 30, c: bleu }) + T(585, 282, '3 coordinates', { s: 30, c: vert })
  + T(400, 372, '126 unknowns', { s: 50 }) + T(400, 446, '360 equations', { s: 50, c: gris }) + bas('6 photos × 30 points × 2 coordinates', 34, 540);

{ // jauge
  const sc = (cx, cy, k, a) => { const p = (x, y) => [cx + k * (x * Math.cos(a) - y * Math.sin(a)), cy + k * (x * Math.sin(a) + y * Math.cos(a))]; const pts = [[-40, -50], [0, -78], [38, -46]], c = [[-62, 60], [62, 60]], g = (a * 180) / Math.PI; return c.map((o) => pts.map((q) => Lg(...p(...o), ...p(...q), clair, 4)).join('')).join('') + pts.map((q) => Pt(...p(...q), vert, 11)).join('') + c.map((o, i) => { const [x, y] = p(...o); return `<g transform="translate(${r(x)} ${r(y)}) scale(${k * 0.62}) translate(${-x} ${-y})">${cam(x, y, g + (i ? -20 : 20))}</g>`; }).join(''); };
  S['07-jauge'] = titre('all three give the same photos') + sc(140, 250, 1.05, 0) + sc(385, 260, 1.05, 0.6) + sc(630, 240, 1.6, 0) + T(140, 420, 'as it is', { s: 34 }) + T(385, 420, 'turned', { s: 34 }) + T(630, 420, 'bigger', { s: 34 }) + T(400, 490, '7 free moves: 3 shifts, 3 turns, 1 scale', { s: 34, c: rouge }) + bas('a 100 mm ruler fixes the scale', 34, 556, { c: vert });
}
{ // structure creuse de JᵀJ, 126 × 126
  const k = 3.2, x0 = 60, y0 = 100, bloc = (a, b, l, h, c) => `<rect x="${r(x0 + a * k)}" y="${r(y0 + b * k)}" width="${r(l * k)}" height="${r(h * k)}" fill="${c}"/>`;
  let d = bloc(0, 0, 126, 126, '#f1f5fb') + bloc(36, 0, 90, 36, '#c3cedd') + bloc(0, 36, 36, 90, '#c3cedd');
  for (let c = 0; c < 6; c++) d += bloc(6 * c, 6 * c, 6, 6, bleu);
  for (let p = 0; p < 30; p++) d += bloc(36 + 3 * p, 36 + 3 * p, 3, 3, vert);
  S['08-creux'] = titre('most pairs of unknowns never meet', 36) + d + Lg(490, 160, 530, 160, bleu, 24) + T(556, 172, '6 cameras', { ...D, s: 34, c: bleu }) + Lg(490, 230, 530, 230, vert, 24) + T(556, 242, '30 points', { ...D, s: 34, c: vert }) + Lg(490, 300, 530, 300, '#c3cedd', 24) + T(556, 312, 'point × camera', { ...D, s: 28, c: gris })
    + T(620, 400, 'remove points', { s: 32 }) + T(620, 440, 'first:', { s: 32 }) + T(620, 496, '126 → 36', { s: 48, c: bleu }) + bas('the table to solve, one row per unknown', 32, 562, { c: gris });
}
{ // ajustement
  const F = py.faisceaux, R = repere(134, 156, 0, 1, { x: 70, y: 100, l: 660, h: 350 }), Y = 300;
  S['09-ajuster'] = titre('the length we want, in mm') + Lg(70, Y + 90, 730, Y + 90, gris, 4) + [135, 140, 145, 150, 155].map((v) => Lg(R.X(v), Y + 82, R.X(v), Y + 98, gris, 4) + T(R.X(v), Y + 136, v, { s: 30, c: gris })).join('')
    + Lg(R.X(F.vraie), 170, R.X(F.vraie), Y + 90, vert, 6, '12 10') + T(R.X(F.vraie), 152, 'true: 150.7', { s: 36, c: vert }) + Pt(R.X(F.avant), 250, rouge, 14) + T(R.X(F.avant) + 24, 262, 'start: 138.6', { ...D, s: 34, c: rouge })
    + Lg(R.X(F.trouvee - F.marge), 330, R.X(F.trouvee + F.marge), 330, bleu, 9) + Pt(R.X(F.trouvee), 330, bleu, 14) + T(R.X(F.trouvee - F.marge) - 18, 342, '150.3 ± 1.0', { a: 'end', s: 36, c: bleu }) + bas('± is a 95% margin; seen points off by 21, then 0.4 pixels', 28, 540);
}
{ // point aberrant
  const q = py.faisceaux.faute, v = [['no mistake', py.faisceaux.serie.ecart_type, bleu, ciel], ['squares', q.erreur, rouge, peche], ['robust cost', q.huber, bleu, ciel]];
  S['10-aberrant'] = titre('one wrong match out of 180') + Lg(70, 440, 730, 440, gris, 4) + v.map(([t, e, c, f], i) => barre(100 + i * 220, 440, e * 62, 160, c, f) + T(180 + i * 220, 440 - e * 62 - 18, `${e.toFixed(1)} mm`, { s: 38, c }) + T(180 + i * 220, 484, t, { s: 32, c })).join('')
    + bas('typical error on the length', 34, 556);
}
S['11-ouverture'] = titre('out of focus, a point takes the shape of the hole', 32) + [[150, GRAND, 'large round hole', encre], [470, CODE, 'coded plate', violet]].map(([x, m, t, c]) => plaque(x, 120, 180, m, c) + Fl(x + 90, 322, x + 90, 372, c) + `<rect x="${x + 15}" y="386" width="150" height="150" fill="#111"/>` + `<path d="${m.flatMap((v, i) => [...v].map((q, j) => (q === '1' ? `M${r(x + 35 + j * 10)} ${r(406 + i * 10)}h10v10h-10z` : ''))).join('')}" fill="#fff" shape-rendering="crispEdges"/>` + T(x + 90, 104, t, { s: 30, c })).join('')
  + T(708, 220, 'lens', { s: 32, c: gris }) + T(708, 470, 'photo', { s: 32, c: gris });
{ // ondes : coupe horizontale du spectre
  const H = (m, f) => { let [a, b] = [0, 0]; m.forEach((v) => [...v].forEach((q, j) => { if (q === '1') { a += Math.cos(2 * Math.PI * f * (j - 5)); b += Math.sin(2 * Math.PI * f * (j - 5)); } })); return Math.hypot(a, b) / 97; };
  const R = repere(0, 0.5, 0, 1, { x: 100, y: 90, l: 640, h: 370 }), f = Array.from({ length: 401 }, (_, i) => i / 800), c = (m, k, e, d) => Ch(f.map((v) => R.p(v, H(m, v))), k, e, d);
  S['12-ondes'] = titre('how much of each wave gets through', 36) + R.axes + c(GRAND, encre, 7, '14 12') + c(CODE, violet, 8) + T(R.X(0.075), R.Y(0.72), 'large round hole: touches zero', { ...D, s: 32 }) + T(R.X(0.17), R.Y(0.36), 'coded plate: stays above', { ...D, s: 32, c: violet }) + T(88, R.Y(1) + 10, '1', { a: 'end', s: 30, c: gris }) + T(88, R.Y(0) + 6, '0', { a: 'end', s: 30, c: gris })
    + T(100, 504, 'wide waves', { ...D, s: 30, c: gris }) + T(740, 504, 'fine waves', { a: 'end', s: 30, c: gris }) + bas('one direction of the image', 32, 562, { c: gris });
}
S['13-essai'] = titre('the noise rises: who wins?') + [[70, GRAND, 'large round', encre], [310, PETIT, 'small round', encre], [550, CODE, 'coded plate', violet]].map(([x, m, t, c]) => plaque(x, 120, 180, m, c) + T(x + 90, 354, t, { s: 34, c })).join('') + boite(110, 400, 220, 90, 'noise 0.3%', encre, '#f1f5fb', 34) + Fl(350, 445, 450, 445, rouge) + boite(470, 400, 220, 90, 'noise 3%', rouge, peche, 34) + bas('choose, then try', 36, 556, { c: bleu });

S['14-bruit'] = titre('the same label, restored four times', 36) + T(300, 112, 'large round', { s: 32 }) + T(580, 112, 'coded plate', { s: 32, c: violet }) + T(20, 236, 'noise', { ...D, s: 30, c: gris }) + T(20, 274, '0.3%', { ...D, s: 34 }) + T(20, 456, 'noise', { ...D, s: 30, c: gris }) + T(20, 494, '3%', { ...D, s: 34, c: rouge })
  + photo(200, 132, 206, Dd['plein-0.003']) + photo(480, 132, 206, Dd['code-0.003'], violet) + photo(200, 358, 206, Dd['plein-0.03']) + photo(480, 358, 206, Dd['code-0.03'], violet);
{ // fermer
  const q = py.conception.photons, v = [['large round', 'plein', GRAND, encre, '#f1f5fb'], ['coded plate', 'code', CODE, violet, lilas], ['tiny round', 'rond', GRAND.map((_, i) => ({ 4: '00000100000', 5: '00001110000', 6: '00000100000' })[i] ?? '00000000000'), bleu, ciel]];
  S['15-fermer'] = titre('photon noise: just close the diaphragm', 36) + Lg(70, 372, 730, 372, gris, 4) + v.map(([t, k, m, c, f], i) => { const e = 100 * q[k].erreur[0], x = 100 + i * 220; return barre(x, 372, e * 32, 160, c, f) + T(x + 80, 372 - e * 32 - 14, `${e.toFixed(1)}%`, { s: 36, c }) + T(x + 80, 410, t, { s: 30, c }) + plaque(x + 35, 440, 90, m, c === violet ? violet : encre); }).join('') + bas('error after restoring, in % of white', 30, 588, { c: gris });
}
{ // distance
  const q = py.hors.distance, s = Object.keys(q).sort((a, b) => a - b), R = repere(0.8, 1.2, 0, 22, { x: 110, y: 90, l: 600, h: 370 }), L = (k, c, d) => { const p = s.map((v) => R.p(+v, 100 * q[v][k][0])); return Ch(p, c, 7, d) + p.map((w) => Pt(...w, c, 10)).join(''); };
  S['16-distance'] = titre('and if the distance is wrong?') + R.axes + [0, 10, 20].map((v) => Lg(110, R.Y(v), 710, R.Y(v), clair, 3) + T(98, R.Y(v) + 10, `${v}%`, { a: 'end', s: 30, c: gris })).join('') + L('plein_03', encre, '14 12') + L('code_03', violet) + T(R.X(0.88), R.Y(16), 'large round hole', { ...D, s: 32 }) + T(R.X(1.0), R.Y(2), 'coded plate', { s: 32, c: violet })
    + [['0.8', '−20%'], ['1.0', 'right'], ['1.2', '+20%']].map(([v, t]) => T(R.X(+v), 500, t, { s: 30, c: gris })).join('') + bas('true spot size, compared with the one assumed', 32, 560);
}
// phase
const M = 24, OBJET = new Array(M * M).fill(0);
['777770000000', '777777700000', '770000770000', '770000770000', '770009999000', '770009999900', '555559999900', '555550999000', '550000000000', '550000000000', '333333333333', '333333333333'].forEach((v, i) => [...v].forEach((c, j) => { OBJET[(i + 6) * M + j + 6] = c / 10; }));
const objet = (f) => Array.from({ length: M * M }, (_, q) => lettre(f(Math.floor(q / M), q % M))).join(''), o = (i, j) => OBJET[((i + M) % M) * M + ((j + M) % M)];
const net = objet(o);
const module2 = Array.from({ length: 48 * 48 }, (_, q) => { const [u, v] = [(Math.floor(q / 48) - 24) / 48, ((q % 48) - 24) / 48]; let [a, b] = [0, 0]; OBJET.forEach((w, p) => { if (w) { const t = 2 * Math.PI * (u * Math.floor(p / M) + v * (p % M)); a += w * Math.cos(t); b += w * Math.sin(t); } }); return a * a + b * b; });
const haut = Math.log10(Math.max(...module2)), figure = module2.map((v) => lettre((Math.log10(v + 1e-3) - haut + 3.5) / 3.5)).join('');
S['17-sans-lentille'] = titre('no lens: a pattern, not an image') + photo(50, 130, 230, net, vert, 5) + Fl(300, 245, 480, 245) + T(390, 222, 'far away', { s: 30, c: gris }) + photo(500, 110, 270, figure) + T(165, 412, 'object', { s: 34, c: vert }) + T(635, 432, 'detector', { s: 34 })
  + coche(70, 494) + T(100, 505, 'kept: brightness of each wave', { ...D, s: 34, c: vert }) + croix(70, 550, 14) + T(100, 562, 'lost: its delay, the phase', { ...D, s: 34, c: rouge });
{
  const roue = Array.from({ length: 4096 }, (_, q) => lettre(Math.abs(Math.hypot(Math.floor(q / 64) - 31.5, (q % 64) - 31.5) - 16) < 5 ? 1 : 0)).join('');
  S['18-echange'] = titre('strengths from one, delays from the other', 34) + photo(40, 100, 200, roue) + photo(40, 340, 200, vraie, vert, 5) + T(262, 190, 'strength', { ...D, s: 34 }) + T(262, 500, 'delay (phase)', { ...D, s: 34, c: vert }) + Fl(400, 210, 474, 262) + Fl(370, 440, 474, 372, vert) + photo(490, 170, 270, Dd.echange, bleu, 5) + T(640, 484, 'the label shows', { s: 34, c: bleu }) + bas('the shape hides mostly in the phase here', 32, 582);
}
S['19-ambiguites'] = titre('three twins, one measurement') + [[net, 'object', vert], [objet((i, j) => o(i - 3, j + 4)), 'moved', encre], [objet((i, j) => o(23 - i, 23 - j)), 'half turn', encre]].map(([m, t, c], i) => photo(40 + 250 * i, 100, 220, m, c, 5) + T(150 + 250 * i, 362, t, { s: 34, c }) + Fl(150 + 250 * i, 378, 330 + 70 * i, 432, gris, 5)).join('') + boite(180, 440, 440, 84, 'the same pattern', encre, '#f1f5fb', 38) + bas('same strengths for every wave', 32, 576, { c: gris });
{
  const B = [[50, 110, 'to waves', bleu, ciel], [430, 110, 'measured strengths', encre, '#f1f5fb'], [430, 330, 'back to an image', bleu, ciel], [50, 330, 'apply what we know', vert, menthe]];
  S['20-alterner'] = titre('go back and forth between two rules', 36) + B.map(([x, y, t, c, f]) => boite(x, y, 320, 110, t, c, f, 28)).join('') + Fl(376, 165, 424, 165) + Fl(590, 226, 590, 322) + Fl(424, 385, 376, 385) + Fl(210, 324, 210, 228) + T(400, 505, 'keep the phase, replace the strength', { s: 34 }) + bas('known: positive, inside a square', 34, 562, { c: vert });
}
{ // réussites
  const q = py.phase.cas, lig = [['exact outline', 'contour'], ['tight square', 'carre'], ['large square', 'large']], X = [470, 670];
  S['21-depart'] = titre('starts that find the object, out of 50', 36) + T(X[0], 128, 'simple', { s: 34 }) + T(X[1], 128, 'hybrid', { s: 34, c: bleu })
    + lig.map(([t, k], i) => { const y = 160 + i * 112, v = ['simple', 'hybride'].map((h) => q[`${k}-${h}`]?.reussis ?? '–'); return Lg(40, y - 10, 760, y - 10, clair, 3) + T(50, y + 62, t, { ...D, s: 36, c: vert }) + v.map((n, j) => (n === '–' ? '' : Bx(X[j] - 75, y + 6, 150, 88, n === 50 ? menthe : n ? '#fff3c9' : peche))).join('') + morceaux(v.map((n, j) => [X[j], y + 66, n, n === '–' ? gris : n === 50 ? vert : n ? encre : rouge]), { s: 46 }); }).join('') + bas('what we know about the outline decides', 34, 562);
}
S['22-piege'] = titre('a good match, a wrong image') + photo(70, 110, 300, net, vert, 5) + photo(430, 110, 300, Dd.trompeur, rouge, 5) + T(220, 456, 'true object', { s: 34, c: vert }) + T(580, 456, 'calculated image', { s: 34, c: rouge }) + T(400, 516, `mismatch with the pattern: ${py.phase.trompeur[0]}%`, { s: 34 }) + bas(`error in the image: ${py.phase.trompeur[1]}%`, 34, 566, { c: rouge });
S['23-separer'] = titre('two ways to design a camera') + T(400, 118, 'one after the other', { s: 34, c: gris }) + boite(60, 140, 290, 90, 'sharpest photo', encre, '#f1f5fb', 34) + Fl(360, 185, 430, 185) + boite(440, 140, 300, 90, 'then the dose', bleu, ciel, 34)
  + T(400, 306, 'together', { s: 34, c: violet }) + Bx(60, 326, 680, 150, lilas, violet) + boite(90, 356, 260, 90, 'plate', violet, '#fff', 34) + doubleFleche(366, 434, 401, violet) + boite(450, 356, 260, 90, 'dose', bleu, '#fff', 34) + bas('one goal: the smallest final error', 36, 550, { c: violet });
{
  const B = [['plate', violet, lilas], ['photo', encre, '#f1f5fb'], ['restored', bleu, ciel], ['error', rouge, peche]];
  S['24-gradient'] = titre('one backward pass, 98 slopes') + B.map(([t, c, f], i) => boite(30 + i * 192, 200, 164, 100, t, c, f, 34) + (i < 3 ? Fl(197 + i * 192, 232, 219 + i * 192, 232, encre, 5).replace('L-28 -15V15Z', 'L-18 -11V11Z') : '')).join('') + Fl(690, 330, 690, 372, rouge) + Ch([[690, 390], [112, 390]], rouge, 7) + Fl(112, 390, 112, 312, rouge) + T(400, 152, 'forward: simulate and restore', { s: 34 }) + T(400, 436, 'backward: who is to blame?', { s: 34, c: rouge }) + bas('97 cells + 1 dose', 38, 530, { c: violet });
}
{ // duel
  const q = py.conception.constant, v = [['optics first', 'separe', encre, '#f1f5fb'], ['best round', 'rond', encre, '#f1f5fb'], ['together', 'ensemble', violet, lilas]];
  const ronds = (n) => { for (let k = 0; k <= 30; k++) { const m = Array.from({ length: 11 }, (_, i) => Array.from({ length: 11 }, (_, j) => ((i - 5) ** 2 + (j - 5) ** 2 <= k ? '1' : '0')).join('')); if (m.join('').replaceAll('0', '').length === n) return m; } throw new Error('rond'); };
  S['25-duel'] = titre('100 labels never seen, noise 1%', 38) + Lg(70, 366, 730, 366, gris, 4) + v.map(([t, k, c, f], i) => { const e = 100 * q[k].erreur[0], x = 100 + i * 220; return barre(x, 366, e * 30, 160, c, f) + T(x + 80, 366 - e * 30 - 14, `${e.toFixed(1)}%`, { s: 40, c }) + T(x + 80, 404, t, { s: 32, c }) + plaque(x + 30, 436, 100, k === 'ensemble' ? q.ensemble.plaque ?? q.plaque : ronds(q[k].cases), c); }).join('') + bas('error after restoring, in % of white', 28, 590, { c: gris });
}
{ // hors conditions
  const R = repereLog(0.003, 0.1, 0, 12, { ly: false, z: { x: 100, y: 90, l: 560, h: 370 } }), B = Object.entries(py.hors.bruit), L = (k, c, e, d) => { const p = B.map(([b, v]) => R.p(+b, 100 * v[k][0])); return Ch(p, c, e, d) + p.map((q) => Pt(...q, c, 10)).join(''); };
  S['26-hors'] = titre('a plate made for 1% noise, used elsewhere', 34) + R.axes + [0, 5, 10].map((v) => Lg(100, R.Y(v), 660, R.Y(v), clair, 3)).join('') + morceaux([0, 5, 10].map((v) => [88, R.Y(v) + 10, `${v}%`]), { a: 'end' }) + Lg(R.X(0.01), R.Y(0), R.X(0.01), R.Y(5.2), violet, 4, '8 10') + L('rond', encre, 6, '14 12') + L('ensemble', violet, 7) + T(R.X(0.0036), R.Y(8.6), 'best round hole', { ...D, s: 34 }) + T(R.X(0.0135), R.Y(4.2), 'designed plate', { ...D, s: 34, c: violet })
    + morceaux(B.map(([b]) => [R.X(+b), 500, `${+(100 * b).toFixed(1)}%`])) + bas('actual noise, in % of white', 34, 560);
}
S['27-reponse'] = titre('put the plate in?') + [['constant noise near 1%, known distance', 'yes: 5.7% instead of 7.0%', vert, menthe, coche], ['noise from photons', 'small gain: 3.9% against 4.4%', encre, '#fff3c9', null], ['noise near 10%', 'no: a round hole does better', rouge, peche, croix]].map(([a, b, c, f, s], i) => { const y = 100 + i * 142; return Bx(40, y, 720, 122, f, c) + (s ? s(90, y + 62) : T(90, y + 76, '≈', { s: 46 })) + T(140, y + 50, a, { ...D, s: 32 }) + T(140, y + 96, b, { ...D, s: 34, c }); }).join('') + bas('error on 100 simulated labels', 32, 570, { c: gris });
export default S;
