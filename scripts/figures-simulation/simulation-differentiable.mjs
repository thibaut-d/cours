import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, gris, clair, vert, rouge, violet, menthe, peche, lilas, r } from './outils.mjs';
import { DUREES, FIN, H, essai, frottement, masse, modele, plein, reseau, suivre, vraie } from '../../src/lib/simulateurs/lecons/simulation-differentiable.ts';

// Couleurs : vérité en vert (tirets), réseau en violet, mesures en orange, équation connue en bleu, danger en rouge.
const lire = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const py = lire('../../src/lib/simulateurs/references/simulation-differentiable.json');
const { duel } = lire('../simulation/simulation-differentiable-reseaux.json');
const A = {};
const orange = '#c2570c';
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 580, s = 32) => T(400, y, t, { s, c });
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const gradX = (R, xs, y = 522, nom = (v) => v) => morceaux(xs.map((v) => [R.X(v), y, nom(v)]));
const gradY = (R, ys, x = 92, nom = (v) => v) => morceaux(ys.map((v) => [x, R.Y(v) + 10, nom(v)]), { a: 'end' });
const Z = { x: 110, y: 110, l: 640, h: 370 };
const moins = (v) => String(v).replace('-', '−');
const cadre = (id, z, t) => `<clipPath id="x3-${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#x3-${id})">${t}</g>`;
const zero = (R, a, b) => Lg(R.X(a), R.Y(0), R.X(b), R.Y(0), clair, 4);
const nue = masse(() => 0);
const pas = (duree) => Math.round(duree / H);
/** Position en cm selon le temps. */
const courbe = (R, etats, c, e = 6, d = '') => Ch(etats.map((u, k) => R.p(k * H, 10 * u[0])), c, e, d);
const lacher = (cm) => [cm / 10, 0];

{ // 01 : l'équation connue oscille trop longtemps
  const R = repere(0, 2, -20, 20, Z);
  const vrai = suivre(vraie, lacher(20), 100, H, 5);
  A['01-manque'] = titre('Something is missing') + zero(R, 0, 2) + courbe(R, suivre(nue, lacher(20), 100), gris, 5, '16 12') + R.axes +
    vrai.filter((_, k) => k % 4 === 0).map((u, k) => Pt(...R.p(k * 4 * H, 10 * u[0]), bleu, 9)).join('') +
    gradX(R, [0, 0.5, 1, 1.5, 2], 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [-20, 0, 20], 92, moins) + T(125, 100, 'cm', { ...D, s: 30, c: gris }) +
    T(440, 150, 'known equation', { ...D, s: 32, c: gris }) + T(440, 195, 'measurements', { ...D, s: 32, c: bleu }) + legende('the real mass stops sooner');
}
{ // 02 : réglages, solveur, trajectoire, perte
  const y = 190, h = 110;
  A['02-derivable'] = titre('A simulation you can differentiate', 40) + boite(30, y, 170, h, 'settings θ', violet, lilas, 30) + boite(245, y, 130, h, 'solver', bleu, ciel, 30) +
    boite(420, y, 165, h, 'trajectory', bleu, ciel, 30) + boite(630, y, 140, h, 'loss L', rouge, peche, 30) +
    Fl(203, y + 55, 243, y + 55, bleu) + Fl(378, y + 55, 418, y + 55, bleu) + Fl(588, y + 55, 628, y + 55, bleu) +
    Lg(700, 310, 700, 400, violet, 7) + Lg(700, 400, 115, 400, violet, 7) + Fl(115, 400, 115, 308, violet) + T(400, 450, 'slope of L', { c: violet, s: 36 }) + legende('adjust θ with this slope, then repeat');
}
{ // 03 et 04 : où le retour lit la jacobienne
  const xs = [150, 400, 650];
  const deux = (nom, decalage, c, bas) => titre(nom) + xs.map((x, i) => boite(x - 65, 130, 130, 90, `u${'₀₁₂'[i]}`, bleu, ciel, 42)).join('') + xs.map((x, i) => boite(x - 65, 390, 130, 90, `μ${'₀₁₂'[i]}`, violet, lilas, 42)).join('') +
    [0, 1].map((i) => Fl(xs[i] + 70, 175, xs[i + 1] - 68, 175, bleu) + Fl(xs[i + 1] - 70, 435, xs[i] + 68, 435, violet)).join('') +
    [0, 1].map((i) => Fl(xs[i + decalage] + (decalage ? -40 : 40), 224, (xs[i] + xs[i + 1]) / 2, 424, c, 6)).join('') +
    morceaux([0, 1].map((i) => [(xs[i] + xs[i + 1]) / 2 + (decalage ? -40 : 40), 320, `A(u${'₀₁₂'[i + decalage]})`]), { c, s: 34 }) + legende(bas);
  A['03-programme'] = deux('Differentiate the program', 0, gris, 'A at the start of each step');
  A['04-equation'] = deux('Differentiate the equation', 1, rouge, 'A at the end of each step');
}
{ // 05 : pentes mesurées selon le pas
  const R = repere(-0.4, 3.4, 30, 42, Z);
  const l = py.pentes;
  const trait = (cle, c) => Ch(l.map((p, i) => R.p(i, p[cle])), c, 5) + l.map((p, i) => Pt(...R.p(i, p[cle]), c, 11)).join('');
  A['05-mesure'] = titre('Two routes, two slopes') + Lg(R.X(-0.4), R.Y(py.vraie_pente), R.X(3.4), R.Y(py.vraie_pente), vert, 5, '16 12') + R.axes + trait('programme', violet) + trait('equation', rouge) +
    morceaux(l.map((p, i) => [R.X(i), 522, `${p.h}${i === 3 ? ' s' : ''}`])) + gradY(R, [30, 35, 40]) + T(125, 100, 'mm per newton', { ...D, s: 30, c: gris }) +
    T(R.X(0.25), R.Y(40.2), 'program', { ...D, c: violet }) + T(R.X(-0.3), R.Y(34.5), 'equation', { ...D, c: rouge }) + T(R.X(-0.3), R.Y(32.3), 'true solution 31.9', { ...D, c: vert, s: 30 }) + legende('they meet as the step h shrinks');
}
const plan = (l = 25, v = 2, z = Z) => repere(-l, l, -v, v, z);
{ // 06 : champ de pentes donné par le réseau entraîné sur 2 s
  const R = plan(25, 2), f = modele(2, 0);
  let t = '';
  for (let x = -20; x <= 20; x += 8) for (let y = -1.6; y <= 1.61; y += 0.64) {
    const [a, b] = f([x / 10, y]);
    const [dx, dy] = [((10 * a) / 50) * Z.l, (-b / 4) * Z.h], n = Math.hypot(dx, dy);
    if (n > 1) t += Fl(R.X(x) - (dx / n) * 22, R.Y(y) - (dy / n) * 22, R.X(x) + (dx / n) * 22, R.Y(y) + (dy / n) * 22, '#a9b5c6', 4);
  }
  A['06-neural'] = titre('The network gives the slope') + t + R.axes + Ch(suivre(f, lacher(20), 200).map((u) => R.p(10 * u[0], u[1])), bleu, 7) + Pt(...R.p(20, 0), orange, 13) +
    gradX(R, [-20, 0, 20], 522, (v) => (v === 20 ? '20 cm' : moins(v))) + gradY(R, [-2, 0, 2], 92, moins) + T(125, 100, 'm/s', { ...D, s: 30, c: gris }) + legende('the solver follows the arrows');
}
{ // 07 : quatre appels par pas
  const xs = [110, 270, 430, 590];
  A['07-solveur'] = titre('Four calls, both ways') + T(60, 135, 'out', { ...D, c: bleu, s: 36 }) + T(60, 495, 'back', { ...D, c: violet, s: 36 }) +
    xs.map((x) => Bx(x - 50, 245, 100, 110, ciel, bleu)).join('') + morceaux(xs.map((x, i) => [x, 314, 'abcd'[i]]), { c: bleu, s: 44 }) +
    [0, 1, 2].map((i) => Fl(xs[i] + 10, 195, xs[i + 1] - 10, 195, bleu) + Fl(xs[i + 1] - 10, 405, xs[i] + 10, 405, violet)).join('') +
    Pt(715, 300, orange, 20) + Fl(715, 330, 625, 400, orange, 6) + morceaux([[700, 215, 'gap with'], [700, 250, 'the data']], { c: orange, s: 30 }) + legende('one RK4 step, four network calls');
}
{ // 08 : erreur selon la durée des fenêtres, réseau seul
  const l = [0.04, 0.1, 0.2, 0.4, 1, 2], R = repereLog(0.03, 2.6, 0.1, 100, { z: Z }), e = py.fenetres['reseau seul'];
  A['08-fenetres'] = titre('How long should a window be?', 40) + [0.1, 1, 10, 100].map((v) => Lg(R.X(0.03), R.Y(v), R.X(2.6), R.Y(v), clair, 3)).join('') + R.axes + l.map((d) => Lg(R.X(d), R.Y(e[d][1]), R.X(d), R.Y(e[d][2]), '#b18acb', 5)).join('') +
    Ch(l.map((d) => R.p(d, e[d][0])), violet, 6) + l.map((d) => Pt(...R.p(d, e[d][0]), violet, 12)).join('') + gradX(R, l, 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [0.1, 1, 10, 100], 98) + T(125, 100, 'error, mm', { ...D, s: 30, c: gris }) +
    T(130, 420, 'dot: median', { ...D, c: violet, s: 32 }) + T(130, 462, 'line: best to worst', { ...D, c: '#8a5aa8', s: 32 }) + legende('network alone, 10 trainings');
}
{ // 09 : creux de l'erreur selon k, ressort sans frottement
  const R = repere(20, 300, 0, 30, Z);
  const e = (k, duree) => { const n = pas(duree); let s = 0; for (let i = 1; i <= n; i++) s += (Math.cos(Math.sqrt(k) * i * H) - Math.cos(10 * i * H)) ** 2; return 20 * Math.sqrt(s / n); };
  A['09-creux'] = titre('A long window has false troughs', 40) + Ch(suite(20, 300, 280, (k) => R.p(k, e(k, 1))), bleu, 7) + Ch(suite(20, 300, 560, (k) => R.p(k, e(k, 4))), rouge, 5) + R.axes +
    gradX(R, [20, 100, 200, 300], 522, (v) => (v === 300 ? '300' : v)) + gradY(R, [0, 10, 20, 30]) + T(125, 100, 'error in cm, against k in N/m', { ...D, s: 30, c: gris }) +
    halo(T(560, 160, '1 s: one trough', { c: bleu, s: 32 })) + halo(T(560, 440, '4 s: eight troughs', { c: rouge, s: 32 })) + legende('start short, then lengthen');
}
{ // 10 : zone mesurée dans le plan de phase
  const R = plan(50, 5);
  const [cx, cy] = R.p(0, 0);
  A['10-seul'] = titre('Good where it has looked') + `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(R.X(20) - cx)}" ry="${r(cy - R.Y(2))}" fill="${ciel}" stroke="${bleu}" stroke-width="4"/>` + R.axes +
    [[13, 0], [0, 1.2], [-8, -1], [17, 0.5]].map((p) => Pt(...R.p(...p), vert, 10)).join('') + Pt(...R.p(40, 0), rouge, 15) +
    gradX(R, [-40, -20, 0, 20, 40], 522, (v) => (v === 40 ? '40 cm' : moins(v))) + gradY(R, [-5, 0, 5], 92, moins) + T(125, 100, 'm/s', { ...D, s: 30, c: gris }) +
    T(cx, 180, 'inside: 0.8 mm', { c: vert, s: 36 }) + T(R.X(40) + 20, 430, 'outside: 32 mm', { ...F, c: rouge, s: 36 }) + legende('20 noise draws, median error');
}
{ // 11 : équation connue plus réseau
  A['11-universelle'] = titre('Keep what you know') + boite(50, 110, 270, 95, 'spring', bleu, ciel) + boite(50, 235, 270, 95, 'damper', bleu, ciel) + Bx(50, 360, 270, 125, lilas, violet) + morceaux([[185, 412, 'network'], [185, 458, '19 settings']], { c: violet, s: 34 }) +
    boite(490, 235, 260, 95, 'acceleration', encre, '#f1f5fb', 34) + Fl(325, 157, 486, 255, bleu) + Fl(325, 282, 486, 282, bleu) + Fl(325, 422, 486, 312, violet) + legende('the network learns only the gap');
}
{ // 12 : trois lâchers, quinze fenêtres
  const R = repere(0, 2, -20, 20, Z);
  A['12-entrainer'] = titre('Three releases, fifteen windows', 40) + zero(R, 0, 2) + [0.4, 0.8, 1.2, 1.6, 2].map((t) => Lg(R.X(t), Z.y, R.X(t), Z.y + Z.h, gris, 3, '4 12')).join('') + R.axes +
    [10, 15, 20].map((cm, i) => { const s = suivre(vraie, lacher(cm), 100, H, 5), c = [bleu, vert, violet][i]; return courbe(R, s, c, 5) + [0, 20, 40, 60, 80].map((k) => Pt(...R.p(k * H, 10 * s[k][0]), orange, 11)).join(''); }).join('') +
    gradX(R, [0, 0.4, 0.8, 1.2, 1.6, 2], 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [-20, 0, 20], 92, moins) + T(125, 100, 'cm', { ...D, s: 30, c: gris }) + legende('each window starts from a measurement');
}
const bande = (R, a, b) => Bx(R.X(a), Z.y, R.X(b) - R.X(a), Z.h, ciel, 'none', 0);
{ // 13 : force apprise, vingt tirages
  const R = repere(-3, 3, -2.5, 2.5, Z);
  A['13-terme'] = titre('The force the network found', 40) + bande(R, -1.6, 1) + zero(R, -3, 3) + cadre('terme', Z, duel.sec['physique+reseau'].map((t) => Ch(suite(-3, 3, 120, (v) => R.p(v, reseau(t)(0, v))), '#b18acb', 3)).join('')) +
    Ch(suite(-3, 3, 200, (v) => R.p(v, frottement(v))), vert, 6, '16 12') + R.axes + gradX(R, [-3, -1.6, 0, 1, 3], 522, (v) => (v === 3 ? '3 m/s' : moins(v))) + gradY(R, [-2, -1, 0, 1, 2], 92, moins) + T(100, 100, 'N', { ...F, s: 30, c: gris }) +
    T(R.X(-0.3), 150, 'measured', { c: bleu, s: 32 }) + T(R.X(0.25), 420, 'true force', { ...D, c: vert, s: 32 }) + legende('tight inside, scattered outside');
}
{ // 14 : les rivaux
  const l = [['spring, damper', '2 settings'], ['polynomial', '4 to 8'], ['table', '9 to 33'], ['right formula', '2']];
  A['14-rivaux'] = titre('Who must it beat?') + l.map(([a, b], i) => { const x = i % 2 ? 415 : 45, y = i < 2 ? 115 : 320; const [c, f] = i === 3 ? [vert, menthe] : [bleu, ciel]; return Bx(x, y, 340, 170, f, c) + morceaux([[x + 170, y + 75, a], [x + 170, y + 128, b, gris]], { c, s: 38 }); }).join('') + legende('same measurements for all');
}
{ // 15 et 16 : le duel
  const NOMS = [['rien', 'nothing added', gris], ['k,c', 'spring retuned', bleu], ['poly solveur', 'polynomial', bleu], ['table solveur', 'table', bleu], ['reseau seul', 'network alone', violet], ['physique+reseau', 'equation + network', violet], ['bonne formule', 'right formula', vert]];
  const barres = (nom, quoi, max) => {
    const X = (v) => 345 + (Math.min(v, max) / max) * 330;
    const val = (v) => (v >= 1000 ? 'over 1 m' : quoi === 'loin' ? (v >= 10 ? Math.round(v) : v) : v >= 1 ? v.toFixed(1) : v.toFixed(2).replace(/0$/, ''));
    return titre(nom, 40) + NOMS.map(([k, , c], i) => { const v = duel && py.duel.sec[k][quoi][0]; return Bx(345, 104 + i * 62, Math.max(4, X(v) - 345), 40, c, 'none', 4); }).join('') +
      morceaux(NOMS.map(([, n, c], i) => [330, 134 + i * 62, n, c]), { a: 'end', s: 32 }) +
      `<text font-size="32" font-weight="700">${NOMS.map(([k, , c], i) => { const v = py.duel.sec[k][quoi][0], plein = v >= max * 0.85; return `<tspan x="${r(plein ? X(v) - 12 : X(v) + 12)}" y="${134 + i * 62}" text-anchor="${plein ? 'end' : 'start'}" fill="${plein ? '#fff' : c}">${val(v)}${i === 0 ? ' mm' : ''}</tspan>`; }).join('')}</text>` +
      legende('median of 20 noise draws');
  };
  A['15-duel'] = barres('Error where we measured', 'dedans', 15);
  A['16-loin'] = barres('Release from 40 cm, never measured', 'loin', 40);
}
{ // 17 : la force qui continue de monter
  const R = repere(0, 3, 0, 9, Z);
  A['17-air'] = titre('A force that keeps rising', 40) + bande(R, 0, 1.6) + cadre('air', Z, duel.air['physique+reseau'].map((t) => Ch(suite(0, 3, 100, (v) => R.p(v, -reseau(t)(0, -v))), '#b18acb', 4)).join('')) +
    Ch(suite(0, 3, 100, (v) => R.p(v, v * v)), vert, 6, '16 12') + R.axes + gradX(R, [0, 1, 1.6, 3], 522, (v) => (v ? `−${v}` : 0)) + gradY(R, [0, 3, 6, 9]) + T(125, 100, 'force in N, against v in m/s', { ...D, s: 30, c: gris }) +
    T(R.X(0.8), 160, 'measured', { c: bleu, s: 32 }) + T(R.X(0.1), 235, 'dashes: true force', { ...D, c: vert, s: 32 }) + T(R.X(0.1), 285, 'purple: networks', { ...D, c: violet, s: 32 }) + legende('outside, most networks level off');
}
{ // 18 : mémoire
  const X = (v) => (v / 3200) * 660;
  A['18-memoire'] = titre('What the way back must find', 40) + T(70, 150, 'keep everything: 3,200 numbers', { ...D, c: rouge }) + Bx(70, 175, X(3200), 70, rouge, 'none', 6) + T(70, 320, 'states only: 202 numbers', { ...D, c: vert }) + Bx(70, 345, X(202), 70, vert, 'none', 6) +
    T(400, 490, '100 steps × 4 calls × 8 numbers', { c: encre, s: 36 }) + legende('states only, then redo each step');
}
{ // 19 : points de reprise
  const R = repereLog(1, 100, 50, 10000, { z: Z }), l = Object.entries(py.memoire.reprises).map(([s, p]) => [Number(s), p]);
  A['19-reprises'] = titre('Less memory, more computation', 40) + [100, 1000, 10000].map((v) => Lg(R.X(1), R.Y(v), R.X(100), R.Y(v), clair, 3)).join('') + R.axes + Ch(l.map((p) => R.p(...p)), violet, 5) + l.map((p) => Pt(...R.p(...p), violet, 12)).join('') +
    gradX(R, [1, 2, 5, 10, 100], 522, (v) => (v === 100 ? '100' : v)) + gradY(R, [100, 1000, 10000], 104, (v) => v.toLocaleString('en')) + T(125, 100, 'solver steps', { ...D, s: 30, c: gris }) + T(R.X(1) + 25, R.Y(4950) + 8, '4,950', { ...D, c: violet, s: 32 }) + T(R.X(10), R.Y(222) - 28, '222', { c: violet, s: 32 }) + T(R.X(100) - 6, R.Y(99) - 28, '99', { ...F, c: violet, s: 32 }) +
    T(R.X(12), 470, 'states kept', { ...D, s: 30, c: gris }) + legende('10 times fewer states, 2.2 times more steps');
}
{ // 20 : refaire l'aller à l'envers, frottement brusque
  const R = repere(0, 2, -400, 400, Z), f = masse((_, v) => frottement(v, 0.01));
  const aller = suivre(f, lacher(20), 100), retour = suivre(f, aller.at(-1), 100, -H);
  A['20-envers'] = titre('Can we rewind?') + zero(R, 0, 2) + cadre('envers', Z, Ch(retour.map((u, k) => R.p(2 - k * H, 100 * u[0])), rouge, 6, '14 12') + Ch(aller.map((u, k) => R.p(k * H, 100 * u[0])), bleu, 6)) + R.axes + Pt(...R.p(0, 100 * retour.at(-1)[0]), rouge, 13) + Pt(...R.p(0, 200), bleu, 13) +
    gradX(R, [0, 1, 2], 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [-400, 0, 400], 98, moins) + T(125, 100, 'mm', { ...D, s: 30, c: gris }) + T(430, 170, 'forward run', { ...D, c: bleu }) + T(430, 215, 'rewind', { ...D, c: rouge }) + legende('friction erases, rewinding amplifies');
}
{ // 21 : frottement trop brusque pour le pas
  const R = repere(-0.3, 0.3, -1.3, 1.3, Z);
  const c = (d) => suite(-0.3, 0.3, 600, (v) => R.p(v, frottement(v, d)));
  A['21-raideur'] = titre('Too abrupt for this step') + zero(R, -0.3, 0.3) + Ch(c(0.1), bleu, 7) + Ch(c(0.005), rouge, 6) + R.axes + gradX(R, [-0.3, 0, 0.3], 522, (v) => (v === 0 ? '0' : moins(v))) + gradY(R, [-1, 0, 1], 92, moins) + T(100, 105, 'N', { ...F, s: 30, c: gris }) +
    T(R.X(0.02), 390, 'gentle: h·λ = 0.24', { ...D, c: bleu, s: 32 }) + T(R.X(0.02), 440, 'abrupt: h·λ = 4.04', { ...D, c: rouge, s: 32 }) + legende('against velocity, m/s; RK4 limit: 2.79');
}
{ // 22 : gradient d'un calcul chaotique
  const R = repereLog(5, 40, 0.1, 1e15, { lx: false, z: { ...Z, x: 130, l: 610 } }), l = Object.entries(py.chaos.puissances).map(([t, p]) => [Number(t), 10 ** p]);
  A['22-chaos'] = titre('Exact, and useless') + [0, 5, 10, 15].map((v) => Lg(R.X(5), R.Y(10 ** v), R.X(40), R.Y(10 ** v), clair, 3)).join('') + Lg(R.X(5), R.Y(1), R.X(40), R.Y(1), vert, 6, '16 12') + R.axes + Ch(l.map((p) => R.p(...p)), violet, 5) + l.map((p) => Pt(...R.p(...p), violet, 12)).join('') +
    gradX(R, [5, 10, 20, 30, 40]) + morceaux([[0, '1'], [5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵']].map(([v, t]) => [118, R.Y(10 ** v) + 10, t]), { a: 'end' }) + T(145, 100, 'size of the gradient', { ...D, s: 30, c: gris }) + T(730, R.Y(1) - 16, 'useful slope: 1.0', { ...F, c: vert, s: 32 }) + legende('Lorenz model, median of 200 starts');
}
{ // 23 : la question du simulateur
  const R = repere(0, 4, -20, 20, Z), s = suivre(vraie, lacher(20), 30, H, 5);
  A['23-apres'] = titre('What happens next?') + Bx(R.X(0.62), Z.y, R.X(4) - R.X(0.62), Z.h, '#eef1f6', 'none', 0) + zero(R, 0, 0.62) + R.axes + s.filter((_, k) => k % 2 === 0).map((u, k) => Pt(...R.p(k * 2 * H, 10 * u[0]), orange, 9)).join('') +
    T(R.X(2.3), 350, '?', { s: 150, c: gris }) + gradX(R, [0, 1, 2, 3, 4], 522, (v) => (v === 4 ? '4 s' : v)) + gradY(R, [-20, 0, 20], 92, moins) + T(125, 100, 'cm', { ...D, s: 30, c: gris }) + legende('measured 0.6 s, predicted up to 4 s');
}
{ // 24 : erreur selon la durée d'apprentissage, vingt tirages
  const R = repereLog(0.25, 2.4, 0.1, 1000, { z: Z });
  const trait = (n, c, dx) => Ch(DUREES.map((d) => [R.X(d) + dx, R.Y(py.cents[`${d}/${n}`].mediane)]), c, 5) + DUREES.map((d) => { const { mediane, bas, haut } = py.cents[`${d}/${n}`], x = R.X(d) + dx; return Lg(x, R.Y(Math.min(haut, 1000)), x, R.Y(bas), c, 4) + Pt(x, R.Y(mediane), c, 11); }).join('');
  A['24-juger'] = titre('Error up to 4 s') + [0.1, 1, 10, 100, 1000].map((v) => Lg(R.X(0.25), R.Y(v), R.X(2.4), R.Y(v), clair, 3)).join('') + R.axes + trait(2, bleu, -14) + trait(0, rouge, 0) + trait(1, violet, 14) +
    gradX(R, DUREES, 522, (v) => (v === 2 ? '2 s' : v)) + gradY(R, [0.1, 1, 10, 100, 1000], 98) + T(125, 100, 'mm', { ...D, s: 30, c: gris }) + morceaux([[745, 140, 'network alone', rouge], [745, 180, 'physics + network', violet], [745, 236, 'physics, tuned', bleu]], { a: 'end', s: 30 }) + legende('against the time measured; 20 draws');
}
{ // 25 : énergie, pire tirage
  const R = repere(0, 1, 0, 2, Z), departs = [[1.3, 0], [0, 1.2], [-0.8, -1], [1.7, 0.5]];
  const E = (u) => (u[0] ** 2 + u[1] ** 2) / 2;
  let pire = [0];
  duel.sec['reseau seul'].forEach((t, i) => departs.forEach((d) => { let bas = Infinity; for (const u of suivre(plein(t), d, 200)) { bas = Math.min(bas, E(u)); if (E(u) - bas > pire[0]) pire = [E(u) - bas, i, d]; } }));
  const trait = (f, c, e) => Ch(suivre(f, pire[2], 50).map((u, k) => R.p(k * H, E(u))), c, e);
  A.pire = pire;
  A['25-energie'] = titre('Energy must go down') + R.axes + trait(plein(duel.sec['reseau seul'][pire[1]]), rouge, 6) + trait(masse(reseau(duel.sec['physique+reseau'][pire[1]])), vert, 6) + gradX(R, [0, 0.5, 1], 522, (v) => (v === 1 ? '1 s' : v)) + gradY(R, [0, 0.5, 1, 1.5, 2]) + T(125, 100, 'J', { ...D, s: 30, c: gris }) +
    T(735, 170, 'network alone', { ...F, c: rouge }) + T(735, 215, 'equation + network', { ...F, c: vert }) + legende('the worst of 20 draws');
}
{ // 26 : seule la somme est connue
  const R = repere(0, 6, -1.5, 4.5, Z);
  const bar = (x, a, b, f) => Bx(R.X(x), R.Y(Math.max(a, b)), 90, Math.abs(R.Y(a) - R.Y(b)), f, 'none', 4);
  const l = py.identifiable.map((i, k) => ({ x: 0.45 + 1.9 * k, c: i.c, N: i.terme[3], S: i.somme[3] }));
  A['26-sens'] = titre('Three answers, one trajectory', 40) + l.map((b) => bar(b.x, 0, b.c, bleu) + bar(b.x + 0.85, 0, b.N, violet)).join('') + Lg(R.X(0), R.Y(l[1].S), R.X(6), R.Y(l[1].S), vert, 6, '16 12') + zero(R, 0, 6) + R.axes +
    morceaux(l.map((b) => [R.X(b.x + 0.8), 522, `c = ${b.c}`]), { c: encre, s: 32 }) + gradY(R, [-1, 0, 1, 2, 3, 4], 92, moins) + T(100, 100, 'N', { ...F, s: 30, c: gris }) +
    `<text font-size="32" font-weight="700" text-anchor="middle">${l.map((b) => `<tspan x="${r(R.X(b.x + 0.85) + 45)}" y="${r(b.N < 0 ? R.Y(b.N) + 34 : R.Y(b.N) + (b.N > 2.6 ? 45 : -12))}" fill="${b.N > 2.6 ? '#fff' : violet}">${moins(b.N)}</tspan>`).join('')}</text>` +
    morceaux([[230, 100, 'damper', bleu], [400, 100, 'network', violet], [560, 100, 'sum 3.2', vert]], { s: 32 }) + legende('only the sum is measured');
}
{ // 27 : quand ?
  const l = [['formula known', 'a simple fit', vert, menthe], ['part known', 'equation + network', violet, lilas], ['nothing known', 'network, near the data', rouge, peche]];
  A['27-reponse'] = titre('Which tool, and when?') + l.map(([a, b, c, f], i) => { const y = 105 + i * 138; return Bx(40, y, 300, 110, '#f1f5fb', clair) + Bx(400, y, 365, 110, f, c) + Fl(345, y + 55, 396, y + 55, c) + morceaux([[190, y + 66, a, encre], [582, y + 66, b, c]], { s: 30 }); }).join('') + legende('in every case, judge on new starts');
}
export const pire = A.pire;
delete A.pire;
export default A;
