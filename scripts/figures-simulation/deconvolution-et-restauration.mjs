import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, halo, croix, coche, r } from './outils.mjs';

// Couleurs : vraie image en vert, photo et mesures en sombre, réponse calculée en bleu, erreur ou perte en rouge.
const py = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/deconvolution-et-restauration.json', import.meta.url), 'utf8'));
const S = {};
const E = { a: 'end' }, D = { a: 'start' };
const titre = (t, s = 38) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 572, o = {}) => T(400, y, t, { s, ...o });
/** Plusieurs étiquettes du même style : [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/** Image carrée décrite par une lettre par pixel (A noir, z blanc) ; les cases voisines égales forment un seul rectangle. */
function photo(x0, y0, l, image, bord = encre, e = 3) {
  const v = [...image].map((c) => LETTRES[Math.min(51, Math.round(LETTRES.indexOf(c) / 3) * 3)]); // 18 gris suffisent, le fichier reste léger
  const N = Math.sqrt(v.length), k = l / N, par = new Map(), p = (n) => Math.round(n * 100) / 100;
  for (let i = 0; i < N; i++) for (let j = 0; j < N;) {
    const c = v[i * N + j];
    let f = j;
    while (f < N && v[i * N + f] === c) f++;
    par.set(c, `${par.get(c) ?? ''}M${p(x0 + j * k)} ${p(y0 + i * k)}h${p((f - j) * k)}v${p(k)}h${-p((f - j) * k)}z`);
    j = f;
  }
  return `<g shape-rendering="crispEdges">${[...par].map(([c, d]) => { const g = Math.round(LETTRES.indexOf(c) * 5); return `<path d="${d}" fill="rgb(${g},${g},${g})"/>`; }).join('')}</g>` + Bx(x0 - 2, y0 - 2, l + 4, l + 4, 'none', bord, 2).replace('stroke-width="4"', `stroke-width="${e}"`);
}
const lettre = (z, haut = 330) => LETTRES[Math.round(Math.min(1, Math.max(0, z / haut)) * 51)];
const mire = Array(4096).fill(50);
for (const [i, c, l] of [[9, 9, 4], [9, 37, 3], [35, 9, 2], [35, 25, 1]]) for (let k = 0; k < 3; k++) for (let a = 0; a < 20; a++) for (let b = 0; b < l; b++) mire[(i + a) * 64 + c + 2 * k * l + b] = 300;
const vraie = mire.map((v) => lettre(v)).join('');
const Dd = py.dessins;

{ // situation
  S['01-situation'] = titre('the scene, and the photo we get') + photo(40, 100, 340, vraie, vert, 5) + photo(420, 100, 340, Dd.photo)
    + T(210, 484, 'true scene', { s: 36, c: vert }) + T(590, 484, 'blurred photo', { s: 36 }) + bas('can we get the lines back?', 38, 556, { c: bleu });
}
const g2 = (d, s = 2) => Math.exp((-d * d) / (2 * s * s));
{ // réponse impulsionnelle
  const t = suite(-8, 8, 16, (v) => v), R = repere(-8, 8, 0, 1, { x: 440, y: 130, l: 310, h: 290 });
  const point = Array.from({ length: 289 }, (_, q) => lettre(q === 144 ? 330 : 0)).join(''), tache = t.flatMap((a) => t.map((b) => lettre(330 * g2(a) * g2(b)))).join('');
  S['02-etalement'] = titre('one point of light, spread out') + photo(40, 110, 165, point, vert, 4) + Fl(122, 292, 122, 336) + photo(40, 350, 165, tache) + T(222, 205, 'scene', { ...D, s: 34, c: vert }) + T(222, 445, 'photo', { ...D, s: 34 })
    + R.axes.replace(/<line[^>]*\/>$/, '') + Ch(suite(-8, 8, 100, (v) => R.p(v, g2(v))), bleu, 7) + Lg(...R.p(-2, g2(2)), ...R.p(2, g2(2)), rouge, 5) + Pt(...R.p(-2, g2(2)), rouge, 9) + Pt(...R.p(2, g2(2)), rouge, 9)
    + halo(T(R.X(0), R.Y(g2(2)) + 44, '2σ', { s: 34, c: rouge })) + T(595, 466, 'distance in pixels', { s: 30, c: gris }) + bas('σ = 2 pixels: the width of the blur', 36, 564);
}
{ // convolution
  const k = 74;
  S['03-convolution'] = titre('photo = blur of the scene + noise') + photo(30, 170, 170, vraie, vert, 4) + T(228, 268, '∗', { s: 56 }) + photo(258, 210, k + 16, suite(-8, 8, 16, (v) => v).flatMap((a, _, t) => t.map((b) => lettre(330 * g2(a) * g2(b)))).join('')) + T(376, 268, '+', { s: 50 })
    + photo(394, 170, 170, Dd.bruit, gris) + T(585, 268, '=', { s: 44 }) + photo(604, 170, 170, Dd.photo)
    + T(115, 392, 'scene x', { s: 34, c: vert }) + T(303, 392, 'blur h', { s: 34 }) + T(479, 392, 'noise', { s: 34, c: gris }) + T(689, 392, 'photo y', { s: 34 }) + bas('every point is replaced by the same smear', 36, 500);
}
{ // photons
  const R = repere(0, 400, 0, 24, { x: 110, y: 100, l: 620, h: 360 });
  S['04-photons'] = titre('more light, more noise, but not as fast', 36) + R.axes + Ch(suite(0, 400, 200, (v) => R.p(v, Math.sqrt(v))), bleu, 8)
    + [[100, 10, 'noise 10: 10%'], [400, 20, 'noise 20: 5%']].map(([a, b, t], i) => Lg(...R.p(a, 0), ...R.p(a, b), clair, 4) + Pt(...R.p(a, b), rouge, 13) + halo(T(R.X(a) + (i ? 0 : 20), R.Y(b) + (i ? -26 : 46), t, { s: 34, c: rouge, a: i ? 'end' : 'start' }))).join('')
    + morceaux([[R.X(0), 500, '0'], [R.X(100), 500, '100'], [R.X(400), 500, '400']]) + bas('photons counted by a pixel', 34, 558);
}
{ // diviser
  S['05-diviser'] = titre('divide by the blur, wave by wave') + photo(40, 120, 330, Dd.photo1) + photo(430, 120, 330, Dd.divise, rouge, 5) + Fl(380, 285, 424, 285, rouge)
    + T(205, 500, 'photo: error 43', { s: 34 }) + T(595, 500, 'divided: error 5,008', { s: 34, c: rouge }) + bas('blur σ = 1 pixel, photon noise', 34, 564, { c: gris });
}
{ // gain et inverse
  const R = repereLog(0.01, 0.5, 0.001, 1000, { lx: false, z: { x: 110, y: 90, l: 640, h: 390 } }), H = (f) => Math.exp(-2 * (Math.PI * 2 * f) ** 2);
  const f = suite(0, 0.5, 300, (v) => v), ok = f.filter((v) => H(v) >= 0.001 && v >= 0.01);
  S['06-gain'] = titre('what the blur keeps, what dividing adds', 36) + [0.01, 1, 100].map((v) => Lg(R.X(0.01), R.Y(v), R.X(0.5), R.Y(v), clair, 3)).join('') + R.axes + Ch(ok.map((v) => R.p(v, H(v))), bleu, 8) + Ch(ok.map((v) => R.p(v, 1 / H(v))), rouge, 8)
    + [1 / 8, 1 / 4].map((v) => Pt(...R.p(v, H(v)), bleu, 12) + Pt(...R.p(v, 1 / H(v)), rouge, 12)).join('')
    + halo(morceaux([[R.X(1 / 8) - 82, R.Y(H(1 / 8)) + 52, '29%', bleu], [R.X(1 / 8) - 66, R.Y(1 / H(1 / 8)) - 20, '× 3', rouge], [R.X(1 / 4) + 22, R.Y(H(1 / 4)) - 4, '0.7%', bleu], [R.X(1 / 4) + 22, R.Y(1 / H(1 / 4)) + 14, '× 139', rouge]], { a: 'start', s: 36 }))
    + T(R.X(0.36), R.Y(0.0035), 'kept: H', { ...D, s: 34, c: bleu }) + T(R.X(0.36), R.Y(420), 'noise: 1/H', { ...D, s: 34, c: rouge }) + morceaux([[98, R.Y(1) + 10, '1'], [98, R.Y(100) + 10, '100'], [98, R.Y(0.01) + 10, '1%']], { a: 'end' })
    + morceaux([[R.X(1 / 8), 518, 'period 8'], [R.X(1 / 4), 518, 'period 4']]) + bas('waves, from wide to narrow; σ = 2 pixels', 32, 572, { c: gris });
}
{ // bougé : deux scènes, une photo
  const ligne = (f) => Array.from({ length: 64 }, (_, j) => f(j)), H = 100;
  const plat = ligne(() => 150), raies = ligne((j) => 150 + 100 * Math.cos((2 * Math.PI * j) / 8));
  const flou = (v) => v.map((_, i) => suite(0, 7, 7, (k) => v[(i - Math.round(k) + 64) % 64]).reduce((a, b) => a + b, 0) / 8);
  const bande = (x, y, v, b) => `<g shape-rendering="crispEdges">${v.map((w, j) => { const g = Math.round(Number(((w / 300) * 255).toFixed(6))); return `<rect x="${r(x + j * 5)}" y="${y}" width="5.2" height="${H}" fill="rgb(${g},${g},${g})"/>`; }).join('')}</g>` + Bx(x - 2, y - 2, 324, H + 4, 'none', b, 2);
  if (Math.max(...flou(raies).map((v) => Math.abs(v - 150))) > 1e-9) throw new Error('bougé');
  S['07-zeros'] = titre('two scenes, the same photo') + bande(40, 130, raies, vert) + bande(40, 330, plat, vert) + bande(440, 130, flou(raies), encre) + bande(440, 330, flou(plat), encre) + Fl(372, 180, 430, 180) + Fl(372, 380, 430, 380)
    + T(200, 274, 'stripes, period 8', { s: 34, c: vert }) + T(200, 474, 'plain grey', { s: 34, c: vert }) + T(600, 274, 'grey', { s: 34 }) + T(600, 474, 'the same grey', { s: 34 }) + bas('the camera moved by 8 pixels', 36, 552, { c: rouge });
}
{ // Wiener
  const R = repere(0, 0.5, 0, 6, { x: 90, y: 90, l: 650, h: 380 }), H = (f) => Math.exp(-2 * (Math.PI * 2 * f) ** 2), k = py.photo.moyenne / 1e4, f = suite(0, 0.5, 300, (v) => v);
  S['08-wiener'] = titre('trust the strong waves, drop the weak ones', 36) + R.axes + Ch(f.filter((v) => 1 / H(v) <= 6).map((v) => R.p(v, 1 / H(v))), rouge, 7, '14 12') + Ch(f.map((v) => R.p(v, H(v) / (H(v) ** 2 + k))), bleu, 9)
    + T(R.X(0.21), R.Y(5.4), 'divide: 1/H', { ...D, s: 36, c: rouge }) + T(R.X(0.25), R.Y(2.6), 'Wiener: W', { ...D, s: 36, c: bleu }) + morceaux([[78, R.Y(1) + 10, '× 1'], [78, R.Y(5) + 10, '× 5']], { a: 'end' }) + morceaux([[R.X(1 / 8), 510, 'period 8'], [R.X(1 / 4), 510, 'period 4']])
    + bas('what each wave is multiplied by', 34, 564, { c: gris });
}
{ // Tikhonov
  S['09-tikhonov'] = titre('two roads, one filter') + boite(40, 120, 330, 96, 'chance', bleu, ciel, 38) + boite(430, 120, 330, 96, 'penalty', violet, '#eadcf5', 38)
    + T(205, 266, 'noise power', { s: 30, c: bleu }) + T(205, 304, 'over signal power', { s: 30, c: bleu }) + T(595, 266, 'dose β² on', { s: 30, c: violet }) + T(595, 304, 'the size of x', { s: 30, c: violet })
    + Fl(205, 326, 320, 392, bleu) + Fl(595, 326, 480, 392, violet) + boite(150, 402, 500, 96, 'the same filter if they match', encre, '#f1f5fb', 34) + bas('0.09² ≈ noise 87 / signal 10,000', 34, 560);
}
{ // dose
  const v = [['0.01', '0.91', 'dose 0.01'], ['0.15', '1.01', 'dose 0.15'], ['0.5', '1.33', 'dose 0.5']];
  S['10-dose'] = titre('turn the dose: mismatch = noise', 36) + v.map(([d, e, t], i) => photo(24 + i * 258, 130, 236, Dd.doses[d], i === 1 ? bleu : gris, i === 1 ? 6 : 3) + T(142 + i * 258, 112, t, { s: 32, c: i === 1 ? bleu : encre }) + T(142 + i * 258, 412, `mismatch ${e}`, { s: 30, c: i === 1 ? bleu : rouge })).join('')
    + bas('mismatch with the photo, in units of noise', 34, 486, { c: gris }) + bas('close to 1: stop there', 38, 552, { c: bleu });
}
{ // essai : la question, sans la réponse
  S['11-essai'] = titre('which change hides the two lines for good?', 34) + photo(280, 90, 240, Dd.photo.split('').map((_, q) => { const i = Math.floor(q / 64), j = q % 64; return lettre(i > 12 && i < 52 && ((j >= 23 && j < 29) || (j >= 35 && j < 41)) ? 300 : 50); }).join(''), vert, 5)
    + boite(50, 390, 320, 100, 'noise × 10', encre, peche, 40) + boite(430, 390, 320, 100, 'blur × 2', encre, ciel, 40) + bas('choose, then try every dose', 36, 560);
}
{ // bords
  const v = [['photo', 'photo', 21, encre], ['fft', 'loop', 40, rouge], ['miroir', 'mirror', 19, bleu]];
  S['12-bords'] = titre('the light that comes from outside the frame', 36) + v.map(([k, t, e, c], i) => photo(24 + i * 258, 140, 236, Dd.bords[k], c, i ? 6 : 3) + T(142 + i * 258, 122, t, { s: 34, c }) + T(142 + i * 258, 424, `error ${e}`, { s: 36, c })).join('')
    + bas('error in the 8 pixels along the edges', 34, 500, { c: gris }) + bas('mean over 10 photos, in photons', 32, 554, { c: gris });
}
{ // flou faux
  const v = [['1.6', 'too narrow', 54, rouge], ['2', 'right', 51, vert], ['2.4', 'too wide', 54, rouge]];
  S['13-flou-faux'] = titre('what if we have the wrong blur?') + v.map(([k, t, e, c], i) => photo(24 + i * 258, 140, 236, Dd.faux[k], c, 5) + T(142 + i * 258, 122, `σ = ${k}`, { s: 36, c }) + T(142 + i * 258, 422, t, { s: 36, c })).join('') + morceaux(v.map(([, , e], i) => [142 + i * 258, 464, `error ${e}`]), { s: 32 })
    + bas('true blur: σ = 2 pixels', 38, 550);
}
{ // vraisemblance de Poisson
  const loi = (m, k) => { let p = Math.exp(-m); for (let i = 1; i <= k; i++) p *= m / i; return p; };
  const vue = (x, m, c, f) => { const R = repere(-0.5, 12.5, 0, 0.24, { x, y: 130, l: 330, h: 270 }); return suite(0, 12, 12, (k) => Math.round(k)).map((k) => Bx(R.X(k) - 10, R.Y(loi(m, k)), 20, R.Y(0) - R.Y(loi(m, k)), k === 7 ? c : f, 'none', 3)).join('') + Lg(x, R.Y(0), x + 330, R.Y(0), gris, 4) + T(R.X(7) + 22, R.Y(loi(m, 7)) - 14, `${(100 * loi(m, 7)).toFixed(0)}%`, { s: 34, c }) + T(R.X(7), 438, '7', { s: 34, c }); };
  S['14-vraisemblance'] = titre('7 photons counted: which mean fits best?', 36) + vue(40, 3, rouge, peche) + vue(430, 6, bleu, ciel) + T(205, 112, 'mean 3', { s: 36, c: rouge }) + T(595, 112, 'mean 6', { s: 36, c: bleu }) + bas('mean 6 makes 7 photons more likely', 36, 510) + bas('the best choice would be a mean of 7', 32, 564, { c: gris });
}
{ // un tour
  const F = [[60, 120, 'blur the guess', bleu, ciel], [430, 120, 'photo ÷ blur', encre, '#f1f5fb'], [430, 330, 'blur the ratio', bleu, ciel], [60, 330, 'multiply', vert, menthe]];
  S['15-richardson-lucy'] = titre('one round of Richardson-Lucy') + F.map(([x, y, t, c, f]) => boite(x, y, 310, 110, t, c, f, 36)).join('') + Fl(374, 175, 424, 175) + Fl(585, 238, 585, 322) + Fl(426, 385, 376, 385) + Fl(215, 324, 215, 240)
    + bas('ratio above 1: brighter; below 1: darker', 34, 510) + bas('a positive image stays positive', 34, 562, { c: vert });
}
{ // arrêt
  const R = repereLog(1, 1000, 40, 75, { ly: false, z: { x: 100, y: 95, l: 640, h: 370 } }), L = py.lucy;
  S['16-arret'] = titre('better, then worse') + R.axes + Ch(L.tours.map((t, i) => R.p(t, L.erreurs[i])), bleu, 8) + Lg(R.X(L.arret), R.Y(40), R.X(L.arret), R.Y(73), rouge, 5, '10 12') + Pt(...R.p(30, L.erreurs[8]), rouge, 13) + halo(T(R.X(L.arret) - 14, R.Y(58), 'stop here: 30', { ...D, s: 34, c: rouge }).replace(/x="[^"]*"/, `x="${r(R.X(L.arret) + 14)}"`))
    + T(R.X(38), R.Y(49.2) + 50, 'best: about 80', { ...D, s: 34, c: vert }) + Pt(...R.p(80, 49.2), vert, 11) + T(R.X(1000), R.Y(71), 'at 1,000: worse', { ...E, s: 34, c: bleu }) + morceaux([[88, R.Y(50) + 10, '50'], [88, R.Y(70) + 10, '70']], { a: 'end' }) + morceaux([1, 10, 100, 1000].map((v) => [R.X(v), 505, v.toLocaleString('en')]))
    + bas('rounds; error to the true scene, in photons', 32, 562, { c: gris });
}
{ // aveugle
  const A = py.aveugle, R = repere(-0.2, 3.2, 0, 380, { x: 100, y: 100, l: 640, h: 360 });
  S['17-aveugle'] = titre('blur unknown: “nothing is blurred” wins', 36) + R.axes + Ch(A.largeurs.map((s, i) => R.p(s, A.cout_mire[i])), bleu, 7) + A.largeurs.map((s, i) => Pt(...R.p(s, A.cout_mire[i]), i ? bleu : rouge, i ? 11 : 15)).join('') + T(R.X(0.62), R.Y(0) - 16, 'no blur: lowest', { ...D, s: 34, c: rouge }) + Lg(R.X(2), R.Y(0), R.X(2), R.Y(300), vert, 5, '10 12') + T(R.X(2), R.Y(315), 'true blur', { s: 34, c: vert })
    + morceaux([0, 1, 2, 3].map((v) => [R.X(v), 500, v])) + bas('blur width tried, σ, in pixels', 34, 556, { c: gris });
}
{ // mesurer le flou
  const t = suite(-8, 8, 16, (v) => Math.round(v)), R = repere(-8, 8, 0, 130, { x: 400, y: 110, l: 350, h: 320 }), h0 = 3000 / t.reduce((a, v) => a + g2(v), 0) ** 2;
  S['18-mesurer-flou'] = titre('photograph a known point') + photo(50, 120, 290, t.flatMap((a) => t.map((b) => lettre(10 + h0 * g2(a) * g2(b), 135))).join('')) + Lg(R.X(-8), R.Y(0), R.X(8), R.Y(0), gris, 4) + t.map((v) => Bx(R.X(v) - 7, R.Y(10 + h0 * g2(v)), 14, R.Y(0) - R.Y(10 + h0 * g2(v)), clair, 'none', 2)).join('') + Ch(suite(-8, 8, 100, (v) => R.p(v, 10 + h0 * g2(v))), bleu, 7)
    + T(195, 460, 'a small bright point', { s: 32 }) + T(575, 476, 'find σ that fits', { s: 34, c: bleu }) + bas('σ = 2.00 pixels, standard deviation 0.02', 36, 552, { c: vert });
}
{ // duel
  const noms = ['plaques', 'etoiles', 'nuages'], m = [['vrai', 'truth', vert], ['rien', 'photo', encre], ['tikhonov', 'squares', encre], ['lucy', 'photons', encre], ['tv', 'jumps', encre]], gagnants = { plaques: ['tv'], etoiles: ['lucy'], nuages: ['tikhonov', 'lucy', 'tv'] };
  S['19-duel'] = m.map(([, t, c], i) => T(172 + i * 138, 44, t, { s: 30, c })).join('') + noms.map((n, l) => m.map(([k, , c], i) => photo(108 + i * 138, 62 + l * 158, 128, Dd.duel[n][k], gagnants[n].includes(k) ? bleu : c === vert ? vert : gris, gagnants[n].includes(k) ? 8 : 2)).join('')).join('') + morceaux(['plates', 'stars', 'clouds'].map((t, l) => [6, 138 + l * 158, t]), { a: 'start', s: 28 }) + bas('blue frame: smallest mean error', 34, 572, { c: bleu });
}
{ // lisibilité
  const m = ['rien', 'tikhonov', 'lucy', 'tv'], n = { erreur: py.duel.nuages.erreur, creux: Object.fromEntries(Object.entries(py.duel.nuages.creux).map(([k, [v]]) => [k, [Math.round(v)]])) }, noms = ['photo', 'squares', 'photons', 'jumps'], Y = (i) => 150 + i * 88;
  S['20-lisible'] = titre('clouds: less error, less detail') + T(330, 112, 'error', { s: 36, c: rouge }) + T(640, 112, 'detail kept', { s: 36, c: bleu }) + morceaux(noms.map((t, i) => [30, Y(i) + 38, t, encre]), { a: 'start', s: 34 })
    + m.map((k, i) => Bx(200, Y(i), n.erreur[k][0] * 13, 54, peche, rouge, 6) + Bx(520, Y(i), Math.max(4, n.creux[k][0] * 11), 54, ciel, bleu, 6)).join('') + morceaux(m.map((k, i) => [212 + n.erreur[k][0] * 13, Y(i) + 38, n.erreur[k][0], rouge]), { a: 'start', s: 36 }) + morceaux(m.map((k, i) => [534 + n.creux[k][0] * 11, Y(i) + 38, `${n.creux[k][0]}%`, bleu]), { a: 'start', s: 36 })
    + bas('mean of 12 images; error in photons', 32, 556, { c: gris });
}
{ // exemples appris
  const e = py.appris.exemples;
  S['21-appris'] = titre('1,500 examples: always two lines', 38) + e.map((v, i) => photo(80 + (i % 3) * 225, 92 + Math.floor(i / 3) * 206, 190, v, vert, 3)).join('') + bas('the answer is a mix of these examples', 36, 556);
}
{ // détail inventé
  const a = py.appris;
  S['22-invente'] = titre('one line in the scene, two in the answer', 36) + [[a.vrai, 'true scene', vert], [a['2'].photo, 'photo', encre], [a['2'].appris, 'learned answer', rouge]].map(([v, t, c], i) => photo(24 + i * 258, 130, 236, v, c, 5) + T(142 + i * 258, 416, t, { s: 33, c })).join('') + bas('the dark gap was never there', 40, 510, { c: rouge });
}
{ // essai du détail
  const a = py.appris['2'];
  S['23-essai-detail'] = titre('erase the detail, blur again, compare', 36) + photo(40, 90, 195, a.appris, rouge, 5) + photo(40, 310, 195, a.efface, bleu, 5) + T(252, 200, 'with', { ...D, s: 36, c: rouge }) + T(252, 420, 'without', { ...D, s: 36, c: bleu }) + Fl(400, 196, 522, 242, rouge) + Fl(400, 402, 522, 356, bleu) + photo(540, 186, 230, a.photo)
    + halo(T(452, 168, 'mismatch 26.2', { s: 32, c: rouge })) + halo(T(452, 462, 'mismatch 24.5', { s: 32, c: bleu })) + T(655, 462, 'photo', { s: 34 }) + bas('closer without: the detail is contradicted', 34, 560);
}
{ // limites : un faux détail (vrai creux 0) devrait être contredit, un vrai confirmé
  const cas = (a, b, c) => py.verdicts.find((v) => v.vrai === a && v.suppose === b && v.vrai_creux === c), X = (n) => 270 + n * 0.98;
  const L = [['true blur 2.5', 'false gap', cas(2.5, 2.5, 0)], ['too narrow', 'false gap', cas(2.5, 2, 0)], ['too wide', 'real gap', cas(2, 2.5, 100)], ['true blur 2', 'faint real gap', cas(2, 2, 33)]];
  S['24-limites'] = titre('500 photos per row: is the test right?', 36) + morceaux(L.flatMap(([t, u], i) => [[30, 122 + i * 92, t, encre], [30, 156 + i * 92, u]]), { a: 'start', s: 30 })
    + L.map(([, , w], i) => { const y = 98 + i * 92, bon = w.vrai_creux ? w.confirme : w.contredit, a = X(bon), b = X(bon + w.indecis); return Bx(270, y, a - 270, 60, vert, 'none', 0) + Bx(a, y, b - a, 60, '#c5cedb', 'none', 0) + Bx(b, y, X(500) - b, 60, rouge, 'none', 0); }).join('')
    + [[90, 'right', vert], [290, 'cannot tell', '#c5cedb'], [560, 'wrong', rouge]].map(([x, t, c]) => Bx(x, 486, 34, 34, c, 'none', 4) + T(x + 46, 514, t, { ...D, s: 34 })).join('');
}
{ // réponse
  const L = [['blur known, little noise', 'sharper'], ['wave erased by the blur', 'lost'], ['detail from examples', 'test it']];
  S['25-reponse'] = titre('can a blurred photo be made sharp?', 38) + L.map(([a, b], i) => Bx(40, 100 + i * 128, 720, 104, [menthe, peche, ciel][i], [vert, rouge, bleu][i]) + [coche(96, 152), croix(96, 280), T(96, 422, '?', { s: 56, c: bleu })][i] + T(146, 164 + i * 128, a, { ...D, s: 33 }) + T(738, 164 + i * 128, b, { ...E, s: 34, c: [vert, rouge, bleu][i] })).join('') + bas('partly; the rest needs an assumption', 36, 552);
}
export default S;
