import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, gris, clair, vert, rouge, violet, menthe, peche, lilas, r } from './outils.mjs';
import { H, LOI, TERMES, VRAIS, biblio, lisser, mesurer, sindy, suivre } from '../../src/lib/simulateurs/lecons/decouvrir-des-lois.ts';

// Couleurs : vérité en vert (tirets), réseau en violet, mesures en orange, équation connue en bleu, danger en rouge.
const lire = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const py = lire('../../src/lib/simulateurs/references/decouvrir-des-lois.json');
const fiche = lire('../simulation/decouvrir-des-lois-campagnes.json');
const A = {};
const orange = '#c2570c';
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 580, s = 32) => T(400, y, t, { s, c });
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const moins = (v) => String(v).replace('-', '−');
const gradX = (R, xs, y = 522, nom = moins) => morceaux(xs.map((v) => [R.X(v), y, nom(v)]));
const gradY = (R, ys, x = 92, nom = moins) => morceaux(ys.map((v) => [x, R.Y(v) + 10, nom(v)]), { a: 'end' });
const Z = { x: 110, y: 110, l: 640, h: 370 };
const cadre = (id, z, t) => `<clipPath id="x6-${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#x6-${id})">${t}</g>`;
const zero = (R, a, b) => Lg(R.X(a), R.Y(0), R.X(b), R.Y(0), clair, 4);
const VRAI20 = suivre(LOI, 2, 0, 100, 5);

{ // 01 : positions mesurées
  const R = repere(0, 2, -22, 22, Z), q = mesurer(2)[2];
  A['01-question'] = titre('What is the law?') + zero(R, 0, 2) + R.axes + q.map((v, k) => (k % 2 ? '' : Pt(...R.p(k * H, 10 * v), orange, 8))).join('') +
    gradX(R, [0, 0.5, 1, 1.5, 2], 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [-20, 0, 20]) + T(125, 100, 'cm', { ...D, s: 30, c: gris }) +
    T(740, 170, 'measured position', { ...F, s: 32, c: orange }) + legende('x″ = ?', encre, 580, 40);
}
{ // 02 : dix termes
  const l = [[0], [1, 2], [3, 4, 5], [6, 7, 8, 9]];
  A['02-bibliotheque'] = titre('Ten allowed terms') + l.map((js, i) => js.map((j, k) => { const b = VRAIS.includes(j); return Bx(400 - js.length * 85 + k * 170 + 8, 100 + i * 105, 154, 86, b ? menthe : '#f1f5fb', b ? vert : clair); }).join('')).join('') + morceaux(l.flatMap((js, i) => js.map((j, k) => [400 - js.length * 85 + k * 170 + 85, 157 + i * 105, TERMES[j], VRAIS.includes(j) ? vert : gris])), { s: 40 }) + legende('the true law uses three of them', vert, 565);
}
{ // 03 : contributions
  const c = py.contributions, l = [['x', c.x, '100', '100'], ['v', c.v, '2', '2'], ['x³', c.x3, '1,000', '0.1']];
  A['03-unites'] = titre('Compare contributions') + morceaux([[640, 125, 'coefficient'], [580, 165, 'm'], [710, 165, 'cm']], { s: 30 }) +
    l.map(([, v], i) => { const y = 195 + i * 105; return Bx(110, y, v * 41, 66, i ? lilas : ciel, i ? violet : bleu, 10) ; }).join('') + morceaux(l.map(([n], i) => [75, 241 + i * 105, n, encre]), { s: 40 }) + morceaux(l.map(([, v], i) => [122 + v * 41, 241 + i * 105, v.toFixed(1), encre]), { s: 34, a: 'start' }) + morceaux(l.flatMap(([, , m, cm], i) => [[580, 241 + i * 105, m, encre], [710, 241 + i * 105, cm, encre]]), { s: 34 }) +
    T(110, 540, 'm/s²', { ...D, s: 30, c: gris }) + legende('the bar does not depend on the unit');
}
{ // 04 : une ou deux amplitudes
  const R = repere(-22, 22, -900, 900, Z);
  const ligne = (a, c, e) => Ch(suite(-a, a, 2, (x) => R.p(x, (a * a * x) / 10)), c, e);
  A['04-semblables'] = titre('One amplitude or two?') + zero(R, -22, 22) + Lg(R.X(0), Z.y, R.X(0), Z.y + Z.h, clair, 4) + R.axes + ligne(20, violet, 8) + ligne(10, bleu, 12) +
    gradX(R, [-20, -10, 0, 10, 20], 522, (v) => (v === 20 ? '20 cm' : moins(v))) + T(125, 100, 'x·v² + 100·x³', { ...D, s: 32, c: gris }) +
    T(R.X(-1), R.Y(640), 'release 20 cm', { ...F, c: violet, s: 32 }) + T(R.X(3), R.Y(-190), 'release 10 cm', { ...D, c: bleu, s: 32 }) + legende('one amplitude, one line: three tied terms');
}
{ // 05 : terme absent, loi du premier tirage
  const w = fiche.sindy['sec//sg'].w[0], R = repere(-3, 3, -14, 14, Z);
  const vraie = (v) => 2 * v + v / Math.sqrt(v * v + 0.01), trouvee = (v) => -(w[2] * v + w[9] * v ** 3);
  A['05-absent'] = titre('The right term is missing') + Bx(R.X(-1.6), Z.y, R.X(1) - R.X(-1.6), Z.h, '#eef2f8', 'none', 0) + zero(R, -3, 3) + R.axes +
    cadre('absent', Z, Ch(suite(-3, 3, 120, (v) => R.p(v, trouvee(v))), rouge, 7) + Ch(suite(-3, 3, 240, (v) => R.p(v, vraie(v))), vert, 6, '16 12')) +
    gradX(R, [-3, -2, -1, 0, 1, 2, 3], 522, (v) => (v === 3 ? '3 m/s' : moins(v))) + gradY(R, [-10, 0, 10]) + T(125, 100, 'braking force, N', { ...D, s: 30, c: gris }) +
    T(R.X(1.75), R.Y(8.4), 'true', { ...F, c: vert, s: 34 }) + T(R.X(1.35), R.Y(-6), 'found', { ...D, c: rouge, s: 34 }) + T(R.X(-0.3), R.Y(-12.6), 'measured zone', { s: 30, c: gris }) + legende('outside the zone, it pushes instead of braking', rouge);
}
{ // 06 : contributions au premier tour
  const { etats, acc } = lisser(mesurer(2)), { loi } = sindy(etats, acc, 0);
  const c = loi.map((a, j) => Math.abs(a) * Math.sqrt(etats.reduce((s, [q, v]) => s + biblio(q, v)[j] ** 2, 0) / etats.length));
  const R = repereLog(0, 10, 0.001, 10, { lx: false, z: { x: 110, y: 110, l: 650, h: 360 } });
  A['06-seuil'] = titre('Fit, remove, repeat') + R.axes + c.map((v, j) => { const b = v >= 0.3, y = R.Y(Math.max(v, 0.0012)); return Bx(R.X(j) + 12, y, 42, R.Y(0.001) - y, b ? menthe : '#e8edf4', b ? vert : gris, 4); }).join('') +
    Lg(110, R.Y(0.3), 760, R.Y(0.3), rouge, 5, '14 10') + morceaux(TERMES.map((t, j) => [R.X(j) + 33, 510, t, VRAIS.includes(j) ? vert : gris]), { s: 28 }) +
    gradY(R, [0.01, 0.1, 1, 10]) + T(125, 100, 'm/s²', { ...D, s: 30, c: gris }) + T(755, R.Y(0.3) - 16, 'threshold 0.3', { ...F, s: 30, c: rouge }) + legende('ten terms, then three');
}
{ // 07 : garanti ou non
  const col = (x, t, c, f, l) => Bx(x, 95, 360, 400, f, c) + T(x + 180, 150, t, { c, s: 38 }) + morceaux(l.map((s, i) => [x + 180, 235 + i * 90, s, encre]), { s: 32 });
  A['07-garantie'] = titre('What does the loop promise?') + col(25, 'guaranteed', vert, menthe, ['the loop ends', 'high threshold:', 'few terms']) + col(415, 'not guaranteed', rouge, peche, ['the best list', 'the true terms', 'prediction elsewhere']) + legende('short does not mean true');
}
{ // 08 : accélération
  const R = repere(0, 1, -35, 35, Z), q = mesurer(2)[2];
  const brut = q.slice(1, 51).map((v, k) => [(k + 1) * H, (q[k + 2] - 2 * v + q[k]) / H ** 2 / 10]);
  const { acc } = lisser([q]);
  A['08-derivee'] = titre('Same data, differentiated twice', 40) + zero(R, 0, 1) + R.axes + cadre('der', Z, brut.map((p) => Pt(...R.p(...p), '#9aa7b8', 9)).join('') + Ch(acc.slice(0, 45).map((a, k) => R.p((k + 6) * H, a)), violet, 7) +
    Ch(VRAI20.slice(0, 51).map(([a, v], k) => R.p(k * H, biblio(a, v).reduce((s, t, j) => s + t * LOI[j], 0))), vert, 5, '14 11')) +
    gradX(R, [0, 0.5, 1], 522, (v) => (v === 1 ? '1 s' : v)) + gradY(R, [-30, 0, 30]) + T(125, 100, 'acceleration, m/s²', { ...D, s: 30, c: gris }) +
    T(740, 145, 'three points', { ...F, s: 32, c: gris }) + T(740, 450, 'smoothed', { ...F, s: 32, c: violet }) + legende('noise: from 12 down to 0.8 m/s²');
}
{ // 09 : forme faible
  const R = repere(0, 1, -22, 22, { x: 60, y: 90, l: 680, h: 210 }), P = repere(0, 1, 0, 1.15, { x: 60, y: 330, l: 680, h: 180 }), q = mesurer(2)[2];
  const a = 0.38, b = 0.62;
  A['09-faible'] = titre('Differentiate the bump, not the data', 38) + Bx(R.X(a), 90, R.X(b) - R.X(a), 420, ciel, 'none', 0) + zero(R, 0, 1) + q.slice(0, 51).map((v, k) => Pt(...R.p(k * H, 10 * v), orange, 8)).join('') + Lg(60, 510, 740, 510, gris, 4) +
    Ch(suite(a, b, 60, (t) => P.p(t, (1 - ((t - 0.5) / 0.12) ** 2) ** 3)), violet, 8) + T(R.X(0.66), 420, 'bump φ(t)', { ...D, c: violet, s: 36 }) + T(R.X(0.66), 120, 'position x', { ...D, c: orange, s: 34 }) + legende('φ is exact: no noise in its slopes', violet);
}
{ // 10 : prévision
  const b = (x, c, f, l) => Bx(x, 170, 300, 290, f, c) + morceaux(l.map((t, i) => [x + 150, 235 + i * 62, t, i === 2 ? c : encre]), { s: 34 });
  A['10-prevoir'] = titre('What does the method keep?') + b(40, vert, menthe, ['noise 2 mm', 'threshold 0.3', '3 terms']) + b(460, violet, lilas, ['noise 8 mm', 'threshold 0.1', '']) + Fl(350, 315, 450, 315, encre) + T(610, 420, '?', { s: 90, c: violet }) + legende('make your prediction first');
}
{ // 11 : listes exactes
  const R = repere(-0.3, 3.3, 0, 200, Z), n = (m) => [1, 2, 4, 8].map((b) => py.campagnes[`dur/${b}/${m}`].exact);
  const t = (m, c) => Ch(n(m).map((v, i) => R.p(i, v)), c, 6) + n(m).map((v, i) => Pt(...R.p(i, v), c, 12)).join('');
  A['11-reussite'] = titre('Exact lists out of 200') + [100, 200].map((v) => Lg(110, R.Y(v), 750, R.Y(v), clair, 3)).join('') + R.axes + t('df', rouge) + t('faible', bleu) + t('sg', violet) +
    morceaux([1, 2, 4, 8].map((b, i) => [R.X(i), 522, i === 3 ? '8 mm' : b])) + gradY(R, [0, 100, 200]) + T(R.X(1.6), R.Y(50), 'three points', { ...F, c: rouge, s: 32 }) + T(R.X(2.25), R.Y(172), 'smoothing', { ...D, c: violet, s: 32 }) + T(R.X(2.95), R.Y(62), 'weak form', { ...F, c: bleu, s: 32 }) + legende('noise on the position');
}
{ // 12 : bonnes et fausses
  const c = py.campagnes['dur/2/sg'], R = repereLog(0, 4, 0.1, 100, { lx: false, z: Z });
  const v = [[0.5, c.juste.dedans[0], vert, menthe], [1.2, c.faux.dedans[0], rouge, peche], [2.5, c.juste.loin[0], vert, menthe], [3.2, c.faux.loin[0], rouge, peche]];
  A['12-juger'] = titre('Right and false equations') + R.grille + R.axes + v.map(([x, y, k, f]) => Bx(R.X(x) - 45, R.Y(y), 90, R.Y(0.1) - R.Y(y), f, k, 6) + halo(T(R.X(x), R.Y(y) - 14, String(y), { s: 34, c: k }))).join('') +
    morceaux([[R.X(0.85), 522, 'in the zone'], [R.X(2.85), 522, 'from 40 cm']], { s: 32, c: encre }) + gradY(R, [0.1, 1, 10, 100]) + morceaux([[250, 145, 'right', vert], [360, 145, 'false', rouge]], { s: 34 }) + T(125, 100, 'error, mm', { ...D, s: 30, c: gris }) + legende('2 mm of noise, 200 draws');
}
{ // 13 : contrôle sans la loi
  const a = py.controles['dur/2/sg'], b = py.controles['sec//sg'].manque;
  const l = [['right list', a.bonnes, vert, menthe], ['extra term', a.trop, violet, lilas], ['missing term', b, rouge, peche]];
  A['13-controle'] = titre('Does the alarm ring?') + T(400, 112, 'new release from 40 cm', { s: 30, c: gris }) + l.map(([, o, c, f], i) => Bx(290, 145 + i * 115, 300, 74, '#f1f5fb', clair, 10) + Bx(290, 145 + i * 115, Math.max(14, (300 * o.alarme40) / o.n), 74, f, c, 10)).join('') +
    morceaux(l.map(([n], i) => [270, 194 + i * 115, n, encre]), { s: 34, a: 'end' }) + morceaux(l.map(([, o, c], i) => [606, 194 + i * 115, `${o.alarme40} / ${o.n}`, c]), { s: 36, a: 'start' }) + legende(`extra term: check its coefficient, ${a.trop.indistinct} / ${a.trop.n}`, violet, 560);
}
{ // 14 : lâchers
  const l = [['10, 10, 10', 'lach/10-10-10'], ['15, 15, 15', 'lach/15-15-15'], ['20, 20, 20', 'lach/20-20-20'], ['10, 15, 20', 'dur/2/sg']];
  A['14-lachers'] = titre('Which releases to measure?') + T(40, 112, 'releases, cm', { ...D, s: 30, c: gris }) + morceaux(l.map(([n], i) => [40, 185 + i * 100, n, encre]), { s: 36, a: 'start' }) +
    l.map(([, k], i) => { const v = py.campagnes[k].exact, y = 140 + i * 100; return Bx(250, y, v * 2.3, 66, i === 3 ? menthe : ciel, i === 3 ? vert : bleu, 10) + T(262 + v * 2.3, y + 45, v, { ...D, s: 36 }); }).join('') + legende('exact lists out of 200');
}
const force = (v) => v / Math.sqrt(v * v + 0.01);
{ // 14 : arbre
  const n = (x, y, t, c = violet, f = lilas) => `<circle cx="${x}" cy="${y}" r="46" fill="${f}" stroke="${c}" stroke-width="4"/>` + T(x, y + 14, t, { s: 42 });
  const tr = (a, b, c, d) => Lg(a, b, c, d, gris, 5);
  A['15-arbre'] = titre('One formula, six nodes') + tr(330, 140, 200, 250) + tr(330, 140, 470, 250) + tr(470, 250, 370, 360) + tr(470, 250, 580, 360) + tr(370, 360, 370, 465) +
    n(330, 140, '÷') + n(200, 250, 'v', bleu, ciel) + n(470, 250, '+') + n(370, 360, '|·|') + n(580, 360, 'b', bleu, ciel) + n(370, 465, 'v', bleu, ciel) + legende('v / (|v| + b)', encre, 575, 38);
}
{ // 15 : évolution contre hasard
  const h = py.formules.sec.hasard, R = repere(0, 4, 0, 0.15, Z);
  const l = [[0.6, h['6'].evolution, violet, lilas], [1.4, h['6'].hasard, gris, '#e8edf4'], [2.6, h['9'].evolution, violet, lilas], [3.4, h['9'].hasard, gris, '#e8edf4']];
  A['16-evolution'] = titre('Evolution against chance') + R.axes + l.map(([x, y, c, f]) => Bx(R.X(x) - 50, R.Y(y), 100, R.Y(0) - R.Y(y), f, c, 6) + T(R.X(x), R.Y(y) - 14, y.toFixed(3), { c, s: 32 })).join('') +
    morceaux([[R.X(1), 522, 'up to 6 nodes', encre], [R.X(3), 522, 'up to 9 nodes', encre]], { s: 32 }) + T(125, 100, 'gap, N', { ...D, s: 30, c: gris }) + gradY(R, [0, 0.1]) + morceaux([[620, 150, 'evolution', violet], [620, 195, 'chance', gris]], { s: 34 }) + legende('evolution wins 10 to 4, then 17 to 2');
}
{ // 16 : front, valeurs du programme 03
  const p = readFileSync(new URL('../../contenu/superieur/simulation/decouvrir-des-lois/code/03-formules.txt', import.meta.url), 'utf8').trim().split('\n').map((l) => [Number(l.match(/(\d) nœud/)[1]), Number(l.match(/écart ([\d.]+)/)[1])]);
  const R = repere(0, 9, 0, 0.85, Z), front = [p[0], p[3], p[4]];
  A['17-front'] = titre('Accuracy against simplicity') + R.axes + Ch(front.map((q) => R.p(...q)), violet, 5, '14 10') + p.map((q, i) => Pt(...R.p(...q), i === 1 || i === 2 ? gris : violet, 14)).join('') +
    morceaux([[R.X(1), R.Y(front[0][1]) - 26, 'a·v', violet], [R.X(4), R.Y(p[1][1]) + 48, 'a·v·|v|', gris], [R.X(5.1), R.Y(p[2][1]) - 26, 'a·v³', gris], [R.X(6.35), R.Y(front[1][1]) - 32, front[1][1].toFixed(3), violet], [R.X(8), R.Y(front[2][1]) - 32, front[2][1].toFixed(3), violet]], { s: 32 }) +
    gradX(R, [1, 4, 6, 8]) + gradY(R, [0, 0.4, 0.8]) + T(125, 100, 'gap, N', { ...D, s: 30, c: gris }) + legende('number of nodes: the big step is at six');
}
{ // 17 : réseau contre formule, à 40 cm
  const { sec, air } = py.formules, R = repereLog(0, 4, 0.1, 100, { lx: false, z: Z });
  const l = [[0.6, sec.reseau.loin[0], violet, lilas], [1.4, sec.loin[0], vert, menthe], [2.6, air.reseau.loin[0], violet, lilas], [3.4, air.loin[0], vert, menthe]];
  A['18-ailleurs'] = titre('Error from 40 cm') + R.grille + R.axes + l.map(([x, y, c, f]) => Bx(R.X(x) - 48, R.Y(y), 96, R.Y(0.1) - R.Y(y), f, c, 6) + halo(T(R.X(x), R.Y(y) - 14, y, { c, s: 34 }))).join('') +
    morceaux([[R.X(1), 522, 'dry friction'], [R.X(3), 522, 'force v·|v|']], { s: 32, c: encre }) + gradY(R, [0.1, 1, 10, 100]) + morceaux([[230, 150, 'network', violet], [230, 195, 'formula', vert]], { s: 34 }) + T(125, 100, 'mm', { ...D, s: 30, c: gris }) + legende('the formula extends better, in these two cases');
}
{ // 18 : trois formes
  const R = repere(-0.5, 0.5, -1.25, 1.25, Z), m = (l, i) => [...l].map((c) => c[i]).sort((a, b) => a - b)[10];
  const f = fiche.formes.sec, c = (n) => [m(f[n], 0), Math.abs(m(f[n], 1))];
  const [a1, b1] = c('abs'), [a2, b2] = c('tanh');
  A['19-formes'] = titre('Three formulas, one plateau') + zero(R, -0.5, 0.5) + R.axes + Ch(suite(-0.5, 0.5, 200, (v) => R.p(v, (a1 * v) / (Math.abs(v) + b1))), violet, 6) + Ch(suite(-0.5, 0.5, 200, (v) => R.p(v, a2 * Math.tanh(v / b2))), bleu, 6) +
    Ch(suite(-0.5, 0.5, 200, (v) => R.p(v, force(v))), vert, 6, '16 12') + gradX(R, [-0.4, 0, 0.4], 522, (v) => (v === 0.4 ? '0.4 m/s' : moins(v))) + gradY(R, [-1, 0, 1]) + T(125, 100, 'force, N', { ...D, s: 30, c: gris }) +
    morceaux([[480, 340, 'true', vert], [480, 385, 'v / (|v| + b)', violet], [480, 430, 'tanh(v / b)', bleu]], { s: 32, a: 'start' }) + legende('the measurements barely separate them');
}
const U = (x) => 50 * x * x + 250 * x ** 4;
{ // 19 : lignes de niveau
  const R = repere(-25, 25, -2.7, 2.7, Z);
  const boucle = (cm) => { const E = U(cm / 100); const h = suite(0, Math.PI, 80, (t) => { const x = (cm / 100) * Math.cos(t); return [100 * x, Math.sqrt(Math.max(0, 2 * (E - U(x))))]; }); return [...h, ...h.toReversed().map(([x, v]) => [x, -v])]; };
  const b = boucle(16.5);
  A['20-energie'] = titre('Follow a level line') + zero(R, -25, 25) + R.axes + [5.5, 11, 16.5, 22].map((c) => Ch(boucle(c).map((p) => R.p(...p)), c === 16.5 ? violet : '#a9b5c6', c === 16.5 ? 8 : 4)).join('') + Fl(...R.p(...b[58]), ...R.p(...b[52]), violet, 8) +
    gradX(R, [-20, 0, 20], 522, (v) => (v === 20 ? '20 cm' : moins(v))) + gradY(R, [-2, 0, 2]) + T(125, 100, 'm/s', { ...D, s: 30, c: gris }) + legende('H keeps the same value along the path', violet);
}
{ // 20 : valeurs du programme 04
  const p = readFileSync(new URL('../../contenu/superieur/simulation/decouvrir-des-lois/code/04-energie.txt', import.meta.url), 'utf8').trim().split('\n').map((l) => [...l.matchAll(/écart ([\d.e-]+) J/g)].map((m) => Number(m[1])));
  const R = repereLog(-0.4, 2.4, 0.001, 100, { lx: false, z: Z }), t = (j, c) => Ch(p.map((q, i) => R.p(i, q[j])), c, 6) + p.map((q, i) => Pt(...R.p(i, q[j]), c, 13)).join('');
  A['21-garantie'] = titre('What is conserved?') + R.grille + R.axes + t(1, vert) + t(0, violet) + morceaux([[R.X(0), 522, '0.04'], [R.X(1), 522, '0.02'], [R.X(2), 522, '0.01 s']]) + gradY(R, [0.001, 0.1, 10]) +
    T(125, 100, 'spread over 10 s, J', { ...D, s: 30, c: gris }) + T(R.X(1), R.Y(5) - 28, 'true energy', { c: vert, s: 34 }) + halo(T(R.X(0.7), R.Y(0.022), 'H of the model', { ...F, c: violet, s: 34 })) + legende('a smaller time step repairs only one');
}
{ // 21 : énergie vraie sur 60 s, premier tirage
  const { hamilton, libre } = fiche.energie.libre;
  const H1 = (t) => ([q, v]) => { let a = 0, b = 0; for (let i = 0; i < 10; i++) { const s = t[30 + i] * (1 - Math.tanh(t[i] * q + t[10 + i] * v + t[20 + i]) ** 2); a += s * t[10 + i]; b -= s * t[i]; } return [10 * a, 10 * b]; };
  const P1 = (t) => ([q, v]) => { let a = t[40], b = t[41]; for (let i = 0; i < 8; i++) { const s = Math.tanh(t[i] * q + t[8 + i] * v + t[16 + i]); a += s * t[24 + i]; b += s * t[32 + i]; } return [10 * a, 10 * b]; };
  const E = ([q, v]) => v * v / 2 + q * q / 2 + q ** 4 / 40, h = 0.01;
  const energie = (f) => { let u = [1.7, 0.5]; const e0 = E(u), l = [[0, 1]]; for (let k = 1; k <= 6000; k++) { const g = (d, s) => [u[0] + s * d[0], u[1] + s * d[1]], a = f(u), b = f(g(a, h / 2)), c = f(g(b, h / 2)), d = f(g(c, h)); u = [0, 1].map((i) => u[i] + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); if (k % 13 === 0) l.push([k * h, E(u) / e0]); } return l; };
  const R = repere(0, 60, 0.7, 1.3, Z);
  A['22-duel'] = titre('The true energy over 60 s') + Lg(110, R.Y(1), 750, R.Y(1), clair, 4) + R.axes + cadre('duel', Z, Ch(energie(P1(libre[0])).map((p) => R.p(...p)), rouge, 5) + Ch(energie(H1(hamilton[0])).map((p) => R.p(...p)), violet, 5)) +
    gradX(R, [0, 20, 40, 60], 522, (v) => (v === 60 ? '60 s' : v)) + gradY(R, [0.8, 1, 1.2]) + T(125, 100, 'energy / energy at the start', { ...D, s: 30, c: gris }) + T(R.X(4), R.Y(1.2), 'free network', { ...D, c: rouge, s: 34 }) + T(R.X(56), R.Y(0.88), 'Hamiltonian network', { ...F, c: violet, s: 34 }) + legende('learned from 2 s of data; first draw');
}
{ // 22 : avec amortisseur
  const e = py.energie.dur, R = repereLog(0, 4, 0.01, 1000, { lx: false, z: Z });
  const l = [['Hamiltonian', e.hamilton.dedans[0], rouge, peche], ['free', e.libre.dedans[0], violet, lilas], ['H + brake', e['hamilton+frein'].dedans[0], violet, lilas], ['formula', e.formule.dedans[0], vert, menthe]];
  A['23-frottement'] = titre('With a damper') + R.grille + R.axes + l.map(([, y, c, f], i) => Bx(R.X(i + 0.5) - 52, R.Y(y), 104, R.Y(0.01) - R.Y(y), f, c, 6) + halo(T(R.X(i + 0.5), R.Y(y) - 14, y, { c, s: 34 }))).join('') + morceaux(l.map(([n], i) => [R.X(i + 0.5), 522, n, encre]), { s: 28 }) +
    gradY(R, [0.01, 1, 100]) + T(125, 100, 'error in the zone, mm', { ...D, s: 30, c: gris }) + legende('the constraint must be true');
}
{ // 23 : deux partages
  const c = py.energie.dur['hamilton+frein'].c.slice(1).map((v) => v.toFixed(2));
  const col = (x, k, f, a, b, d, e) => Bx(x, 95, 360, 400, f, k) + boite(x + 40, 125, 280, 80, a, encre, '#fff', 38) + T(x + 180, 245, '+', { s: 40 }) + boite(x + 40, 262, 280, 80, b, encre, '#fff', 38) + morceaux([[x + 180, 400, d, encre], [x + 180, 455, e, k]], { s: 32 });
  A['24-partage'] = titre('Two ways to share') + col(25, rouge, peche, 'damper c·v', 'network N(v)', 'both can brake', 'c unknown') + col(415, vert, menthe, 'damper c·v', 'energy H(x, v)', 'H cannot brake', `c: ${c[0]} to ${c[1]}`) + legende('one job, one piece');
}
{ // 24 : deux masses
  const R = repere(0, 2, -22, 22, Z), s = suivre([0, -10, -2, 0, 0, 0, 0, 0, 0, 0], 2, 0, 200, 4).slice(0, 101);
  A['25-invisible'] = titre('Two masses, one motion') + zero(R, 0, 2) + R.axes + Ch(s.map(([q], k) => R.p(k * H, 10 * q)), bleu, 7) + s.filter((_, k) => k % 5 === 0).map(([q], k) => Pt(...R.p(k * 5 * H, 10 * q), orange, 11)).join('') +
    gradX(R, [0, 1, 2], 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [-20, 0, 20]) + T(125, 100, 'cm', { ...D, s: 30, c: gris }) + T(740, 150, '1 kg, 100 N/m, 2 kg/s', { ...F, c: bleu, s: 32 }) + T(740, 195, '2 kg, 200 N/m, 4 kg/s', { ...F, c: orange, s: 32 }) + legende('motion gives only ratios');
}
{ // 25 : du connu vers l'inconnu
  const l = [['known physics', py.formules.sec.sans.dedans, bleu, ciel, 350], ['+ a network', py.formules.sec.reseau.dedans[0], violet, lilas, 215], ['+ a formula', py.formules.sec.formes.racine.dedans[0].toFixed(2), vert, menthe, 105]];
  A['26-ordre'] = titre('From known to unknown') + l.map(([n, v, c, f, h], i) => Bx(35 + i * 250, 490 - h, 230, h, f, c) + morceaux([[150 + i * 250, 490 - h + 44, `${v} mm`, c], [150 + i * 250, 490 - h + 86, n, encre]], { s: 32 })).join('') + legende('heights not to scale');
}
{ // 26 : que choisir
  const l = [['a few forms', 'tune them', vert, menthe], ['a sum of terms', 'SINDy', bleu, ciel], ['a conserved energy', 'Hamiltonian network', violet, lilas], ['nothing on the form', 'network, then formula', rouge, peche]];
  A['27-choix'] = titre('What you know, what you try') + l.map(([a, b, c, f], i) => { const y = 95 + i * 108; return Bx(25, y, 330, 88, '#f1f5fb', clair) + Bx(415, y, 360, 88, f, c) + Fl(360, y + 44, 411, y + 44, c) + morceaux([[190, y + 55, a, encre], [595, y + 55, b, c]], { s: 32 }); }).join('') + legende('always judge elsewhere');
}
{ // 27 : réponse
  const s = (k) => `${py.campagnes[k].exact} / 200`;
  const l = [['right terms, 2 mm', s('dur/2/sg'), vert, menthe], ['right terms, 8 mm', s('dur/8/sg'), bleu, ciel], ['missing term', '0 / 200', rouge, peche]];
  A['28-reponse'] = titre('Recover the equation?') + l.map(([a, b, c, f], i) => { const y = 105 + i * 138; return Bx(40, y, 400, 110, '#f1f5fb', clair) + Bx(500, y, 265, 110, f, c) + Fl(445, y + 55, 496, y + 55, c) + morceaux([[240, y + 66, a, encre], [632, y + 68, b, c]], { s: 38 }); }).join('') + legende('check an equation elsewhere');
}
export default A;
