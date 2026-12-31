import { r, encre, bleu, ciel, gris, clair, vert, rouge, violet, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, Code, Programme, repere, suite, croix, coche } from './outils.mjs';
import { LATENCE, DEBIT, pas, BANDES } from '../../src/lib/simulateurs/lecons/calcul-distribue-mpi.ts';

// Couleurs : calcul en vert, échange, latence et attente en rouge, données et mémoire en bleu, décision commune en violet.
// Les durées « here » sont des mesures notées (hors du script) ; celles marquées « model » viennent du modèle du simulateur.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const titre = (t, s = 44) => T(400, 60, t, { s });
const net = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
/** Plusieurs textes de même style, comptés comme un seul. */
const rangees = (cases, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${net(v)}</tspan>`).join('')}</text>`;
const barre = (x, y, l, h, c, f) => Bx(x, y, l, h, f, c, 6);
const case_ = (x, y, l, h, f = '#fff', b = gris, d = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="5" fill="${f}" stroke="${b}" stroke-width="3"${d && ` stroke-dasharray="${d}"`}/>`;

{ // grille géante : même échelle, 160 Go pour 700 px
  const u = 700 / 160;
  A['01-geante'] = titre('one plate, too much memory') + T(50, 125, 'the plate: 160 GB', { ...S, c: rouge, s: 38 }) + barre(50, 140, 160 * u, 62, rouge, peche) +
    T(50, 255, 'one computer: 32 GB', { ...S, c: bleu, s: 38 }) + barre(50, 270, 32 * u, 62, bleu, ciel) +
    T(50, 400, 'eight computers', { ...S, c: vert, s: 38 }) + Array.from({ length: 8 }, (_, i) => barre(50 + i * 88, 415, 80, 80, vert, menthe)).join('') + rangees(Array.from({ length: 8 }, (_, i) => [90 + i * 88, 467, '20']), { c: vert, s: 38 }) + T(400, 555, '20 GB each', { c: vert, s: 40 });
}
A['02-rang'] = titre('one program, started four times') + Bx(60, 90, 680, 66, '#f1f5fb', clair) + Code(400, 133, 'mpiexec -n 4 python plaque.py', { a: 'middle', s: 34 }) +
  [0, 1, 2, 3].map((i) => Bx(35 + i * 190, 190, 160, 250, ciel, bleu, 12) + barre(55 + i * 190, 320, 120, 50, vert, menthe)).join('') + rangees([0, 1, 2, 3].map((i) => [115 + i * 190, 235, `rank ${i}`]), { s: 38 }) +
  rangees([0, 1, 2, 3].flatMap((i) => [[115 + i * 190, 292, 'its strip', vert], [115 + i * 190, 418, 'memory', bleu]]), { s: 30 }) + [0, 1, 2].map((i) => Fl(170 + i * 190, 480, 250 + i * 190, 480, rouge, 6) + Fl(170 + i * 190, 480, 135 + i * 190, 480, rouge, 6)).join('') + T(400, 555, 'neighbours send messages', { c: rouge, s: 40 });
A['03-message'] = titre('one Send, one Recv') + Programme(110, 90, 580, 275, [[0, 'rang = comm.Get_rank()'], [0, 'if rang == 0:', bleu], [1, 'comm.Send(x, dest=1)', bleu], [0, 'if rang == 1:', vert], [1, 'comm.Recv(y, source=0)', vert]], 34, 50) +
  Bx(60, 400, 250, 120, ciel, bleu, 12) + Bx(490, 400, 250, 120, menthe, vert, 12) + rangees([[185, 445, 'rank 0', bleu], [615, 445, 'rank 1', vert]], { s: 36 }) + rangees([[185, 495, 'x = 0 1 2', bleu], [615, 495, 'y = 0 1 2', vert]], { s: 36 }) + Fl(322, 460, 478, 460, rouge, 9) + T(400, 575, 'the numbers are copied', { s: 36 });
{
  const u = 150, l1 = LATENCE * u, l2 = (8000 / DEBIT) * u;
  A['04-duree'] = titre('one long, or 1,000 short') + T(50, 135, 'one message, 1,000 numbers', { ...S, s: 36 }) + barre(50, 150, l1, 80, rouge, peche) + barre(50 + l1, 150, l2, 80, bleu, ciel) +
    T(50 + l1 + l2 + 25, 205, '1.8 µs', { ...S, s: 46 }) + rangees([[50, 270, 'latency 1.15', rouge], [290, 270, 'bytes 0.65', bleu]], { a: 'start', s: 34 }) +
    T(50, 355, '1,000 messages, 1 number each', { ...S, s: 36 }) + Array.from({ length: 28 }, (_, i) => barre(50 + i * 18, 370, 14, 80, rouge, peche)).join('') + T(570, 425, '…', { s: 50 }) + T(610, 425, '1,151 µs', { ...S, c: rouge, s: 40 }) +
    T(400, 555, 'model, network measured in 2020', { c: gris, s: 34 });
}
{
  const duo = (y, a, b, c1, c2, f1, f2) => Bx(60, y, 240, 110, f1, c1, 12) + Bx(500, y, 240, 110, f2, c2, 12) + rangees([[180, y + 45, 'rank 0', encre], [620, y + 45, 'rank 1', encre]], { s: 34 }) + rangees([[180, y + 90, a, c1], [620, y + 90, b, c2]], { s: 38 });
  A['05-blocage'] = titre('each one waits for the other') + duo(110, 'Send', 'Send', rouge, rouge, peche, peche) + Fl(312, 165, 385, 165, rouge) + Fl(488, 165, 415, 165, rouge) + Lg(400, 115, 400, 215, encre, 9) + T(400, 280, 'nobody receives: deadlock', { c: rouge, s: 40 }) +
    duo(345, 'Send', 'Recv', bleu, vert, ciel, menthe) + Fl(312, 400, 488, 400, vert, 9) + T(400, 520, 'one sends, one receives', { c: vert, s: 40 });
}
A['06-chance'] = titre('the same wrong order, two results', 42) + Bx(40, 100, 720, 165, menthe, vert) + rangees([[70, 160, 'Send, then Recv'], [70, 222, 'up to 10,000,000 numbers']], { a: 'start', s: 38 }) + coche(690, 150) + T(690, 222, 'done', { c: vert, s: 36 }) +
  Bx(40, 300, 720, 165, peche, rouge) + rangees([[70, 360, 'Ssend, then Recv'], [70, 422, '1 number, stopped after 30 s']], { a: 'start', s: 38 }) + croix(690, 345) + T(690, 422, 'stuck', { c: rouge, s: 36 }) + T(400, 545, 'a trial that finishes is not a proof', { s: 40 });
A['07-sendrecv'] = titre('send and receive together') + T(40, 120, 'the edges go up', { ...S, c: bleu, s: 34 }) + Programme(25, 132, 750, 100, [[0, 'comm.Sendrecv(T[1], dest=haut,', bleu], [0, '              recvbuf=T[-1], source=bas)', bleu]], 30, 40) +
  T(40, 280, 'the edges go down', { ...S, c: vert, s: 34 }) + Programme(25, 292, 750, 100, [[0, 'comm.Sendrecv(T[-2], dest=bas,', vert], [0, '              recvbuf=T[0], source=haut)', vert]], 30, 40) +
  [0, 1, 2].map((i) => case_(200, 420 + i * 58, 400, 36, '#fff', encre)).join('') + [0, 1].map((i) => Fl(330, 494 + i * 58, 330, 440 + i * 58, bleu, 6) + Fl(470, 440 + i * 58, 470, 494 + i * 58, vert, 6)).join('');
{ // rangées fantômes
  const g = (y, k) => [0, 1, 2, 3].map((i) => case_(60, y + i * 46, 400, 40, k[i] ? k[i][1] : '#fff', k[i] ? k[i][0] : gris, k[i]?.[2] ? '9 8' : '')).join('');
  A['08-fantome'] = titre('a copy of the neighbour’s row') + g(110, [null, null, [bleu, ciel], [vert, '#fff', 1]]) + g(340, [[bleu, '#fff', 1], [vert, menthe], null, null]) +
    Ch([[470, 222], [515, 222], [515, 360], [490, 360]], bleu, 6) + Fl(515, 360, 466, 360, bleu, 6) + Ch([[470, 406], [560, 406], [560, 268], [490, 268]], vert, 6) + Fl(560, 268, 466, 268, vert, 6) +
    rangees([[260, 140, 'process 0', encre], [260, 232, 'last real row', bleu], [260, 278, 'ghost row', vert], [260, 370, 'ghost row', bleu], [260, 416, 'first real row', vert], [260, 508, 'process 1', encre]], { s: 30 }) + rangees([[680, 250, 'copied'], [680, 292, 'before'], [680, 334, 'each step']], { s: 36 }) + T(400, 575, 'read, never computed', { s: 38 });
}
{
  const p1 = Bx(50, 130, 280, 280, ciel, bleu, 4) + `<rect x="120" y="200" width="70" height="70" fill="${rouge}"/>`;
  const h = 44, y = (i) => 110 + i * 92;
  const p2 = [0, 1, 2, 3].map((i) => Bx(470, y(i), 280, h, ciel, bleu, 4)).join('') + `<rect x="540" y="${y(1)}" width="70" height="${h}" fill="${rouge}"/>` + [0, 1, 2].map((i) => Fl(660, y(i + 1) + 8, 660, y(i) + h - 6, vert, 5) + Fl(710, y(i) + h - 8, 710, y(i + 1) + 6, vert, 5)).join('');
  A['09-echange'] = titre('cut or whole, the same plate') + p1 + p2 + rangees([0, 1, 2, 3].map((i) => [500, y(i) + 34, i]), { c: bleu, s: 34 }) + T(400, 290, '=', { s: 80 }) + T(190, 465, 'in one piece', { s: 36 }) + T(610, 480, 'four processes', { s: 36 }) + T(400, 555, '200 steps, difference: 0.0', { c: vert, s: 42 });
}
{ // bandes et blocs, 16 processus
  const c = 300, h = c / 16, b = c / 4, y0 = 120;
  const g = Array.from({ length: 17 }, (_, i) => Lg(60, y0 + i * h, 360, y0 + i * h, gris, 2)).join('') + Lg(60, y0, 60, y0 + c, gris, 3) + Lg(360, y0, 360, y0 + c, gris, 3);
  const d = Array.from({ length: 5 }, (_, i) => Lg(440, y0 + i * b, 740, y0 + i * b, gris, 3) + Lg(440 + i * b, y0, 440 + i * b, y0 + c, gris, 3)).join('');
  const yb = y0 + 7 * h, xk = 440 + b, yk = y0 + b;
  A['10-decoupe'] = titre('same surface, less edge') + g + `<rect x="60" y="${yb}" width="300" height="${h}" fill="${menthe}"/>` + Lg(60, yb, 360, yb, rouge, 6) + Lg(60, yb + h, 360, yb + h, rouge, 6) + Fl(210, yb, 210, yb - 50, rouge, 6) + Fl(210, yb + h, 210, yb + h + 50, rouge, 6) +
    d + `<rect x="${xk}" y="${yk}" width="${b}" height="${b}" fill="${menthe}" stroke="${rouge}" stroke-width="6"/>` + Fl(xk + b / 2, yk, xk + b / 2, yk - 45, rouge, 6) + Fl(xk + b / 2, yk + b, xk + b / 2, yk + b + 45, rouge, 6) + Fl(xk, yk + b / 2, xk - 45, yk + b / 2, rouge, 6) + Fl(xk + b, yk + b / 2, xk + b + 45, yk + b / 2, rouge, 6) +
    rangees([[210, 475, '16 strips'], [590, 475, '16 blocks']], { s: 38 }) + rangees([[210, 525, '2 long messages'], [590, 525, '4 short messages']], { c: rouge, s: 36 }) + T(400, 580, '16 processes, same work each', { c: vert, s: 32 });
}
{
  const m = pas(1000, 64, BANDES), u = 720 / (m.calcul + m.echange);
  A['11-part'] = titre('one step, two parts') + T(40, 130, '64 strips', { ...S, s: 40 }) + barre(40, 150, m.echange * u, 100, rouge, peche) + barre(40 + m.echange * u, 150, m.calcul * u, 100, vert, menthe) + rangees([[40 + (m.echange * u) / 2, 213, '3.6 µs', rouge], [40 + m.echange * u + (m.calcul * u) / 2, 213, '6.1 µs', vert]], { s: 40 }) +
    rangees([[40 + (m.echange * u) / 2, 295, 'exchange, 37%', rouge], [40 + m.echange * u + (m.calcul * u) / 2, 295, 'computing', vert]], { s: 34 }) + T(40, 385, '64 blocks', { ...S, s: 40 }) + case_(40, 405, 720, 100, '#fff', gris, '14 12') + T(400, 478, '?', { s: 66 }) + T(400, 565, 'model, 1,000 × 1,000 nodes', { c: gris, s: 34 });
}
{ // opérations collectives
  const L = [['Bcast', 'A', '', '', 'A', 'A', 'A'], ['Scatter', 'ABC', '', '', 'A', 'B', 'C'], ['Gather', 'A', 'B', 'C', 'ABC', '', ''], ['Reduce', '1', '2', '3', '6', '', ''], ['Allreduce', '1', '2', '3', '6', '6', '6']];
  const X = (j) => (j < 3 ? 235 + j * 82 : 540 + (j - 3) * 82), y = (i) => 145 + i * 82;
  A['12-collective'] = titre('who has it, who needs it?') + rangees([[354, 125, 'before', bleu], [660, 125, 'after', vert]], { s: 34 }) + L.map((l, i) => l.slice(1).map((v, j) => case_(X(j), y(i), 74, 60, v ? (j < 3 ? ciel : menthe) : '#fff', v ? (j < 3 ? bleu : vert) : clair)).join('') + Fl(486, y(i) + 30, 528, y(i) + 30, encre, 6)).join('') +
    rangees(L.map((l, i) => [35, y(i) + 42, l[0]]), { a: 'start', s: 36 }) + rangees(L.flatMap((l, i) => l.slice(1).map((v, j) => [X(j) + 37, y(i) + 42, v]).filter((q) => q[2])), { s: 32 }) + T(400, 585, 'one box per process', { c: gris, s: 32 });
}
{ // arbre
  const X = (k) => 235 + k * 73, Y = (t) => 135 + t * 105;
  let s = '';
  for (let t = 0; t < 4; t++) for (let k = 0; k < 8; k++) s += k < 2 ** t ? Pt(X(k), Y(t), vert, 17) : `<circle cx="${r(X(k))}" cy="${Y(t)}" r="15" fill="#fff" stroke="${gris}" stroke-width="4"/>`;
  for (let t = 0; t < 3; t++) for (let k = 0; k < 2 ** t; k++) { const k2 = k + 2 ** t, dx = X(k2) - X(k), dy = 105, d = Math.hypot(dx, dy); s = Fl(X(k) + (dx / d) * 20, Y(t) + (dy / d) * 20, X(k2) - (dx / d) * 20, Y(t + 1) - (dy / d) * 20, bleu, 5) + s; }
  A['13-arbre'] = titre('those who know double') + s + rangees([[30, Y(0) + 12, 'start'], [30, Y(1) + 12, 'round 1'], [30, Y(2) + 12, 'round 2'], [30, Y(3) + 12, 'round 3']], { a: 'start', s: 36 }) + T(400, 555, '1,024 processes: 10 rounds', { c: vert, s: 44 });
}
A['14-decision'] = titre('one answer for all') + [0.02, 0.31, 0.07, 0.01].map((_, i) => Bx(35 + i * 190, 100, 160, 115, ciel, bleu, 12) + Bx(35 + i * 190, 385, 160, 80, lilas, violet, 12)).join('') + rangees([0, 1, 2, 3].map((i) => [115 + i * 190, 142, `rank ${i}`]), { s: 34 }) + rangees(['0.02', '0.31', '0.07', '0.01'].map((v, i) => [115 + i * 190, 195, v]), { c: bleu, s: 40 }) +
  [0, 1, 2, 3].map((i) => Fl(115 + i * 190, 222, 115 + i * 190, 260, gris, 5) + Fl(115 + i * 190, 340, 115 + i * 190, 380, gris, 5)).join('') + Bx(25, 266, 750, 68, '#f1f5fb', clair) + Code(400, 311, 'ecart = comm.allreduce(local, op=MPI.MAX)', { a: 'middle', s: 32 }) + rangees([0, 1, 2, 3].map((i) => [115 + i * 190, 440, '0.31']), { c: violet, s: 42 }) + T(400, 545, 'above 0.05: nobody stops', { c: violet, s: 42 });
{
  const L = [['p = 1', '12.0901461298633', '35'], ['p = 2', '12.0901461298634', '45'], ['p = 4', '12.0901461298634', '35'], ['p = 8', '12.0901461298634', '10'], ['true', '12.0901461298634', '27']];
  A['15-somme'] = titre('same sum, other roundings') + L.map(([n, a, b], i) => (i === 4 ? Bx(30, 422, 740, 74, menthe, vert, 10) : '') + `<text x="250" y="${160 + i * 78}" font-family="Consolas, Menlo, monospace" font-size="44" font-weight="700" fill="${gris}">${a.slice(0, -1)}<tspan fill="${i === 4 ? vert : rouge}">${a.slice(-1)}${b}</tspan></text>`).join('') + rangees(L.map(([n], i) => [60, 160 + i * 78, n]), { a: 'start', s: 44 }) + T(400, 565, 'p: number of processes', { s: 38 });
}
{
  const u = 700 / 28.41, a = 5.41 * u, b = 11.5 * u;
  A['16-gradient'] = titre('two sums per round') + barre(50, 200, a, 110, bleu, ciel) + barre(50 + a, 200, b, 110, rouge, peche) + barre(50 + a + b, 200, b, 110, rouge, peche) + rangees([[50 + a / 2, 268, '5.4 µs', bleu], [50 + a + b / 2, 268, '11.5 µs', rouge], [50 + a + 1.5 * b, 268, '11.5 µs', rouge]], { s: 38 }) +
    rangees([[50 + a / 2, 180, 'edges', bleu], [50 + a + b / 2, 180, 'first sum', rouge], [50 + a + 1.5 * b, 180, 'second sum', rouge]], { s: 36 }) + rangees([[50, 360, 'with 4 neighbours', bleu], [750, 410, 'with all 1,024 processes', rouge]], { s: 36 }).replace('x="50" y="360"', 'x="205" y="360"').replace('x="750" y="410"', 'x="530" y="410"') + T(400, 500, 'nobody goes on without the sums', { s: 40 }) + T(400, 565, 'model, computing not drawn', { c: gris, s: 34 });
}
{ // règle bandes ou blocs
  const e = (m, q) => [2 * (LATENCE + (8 * m) / DEBIT), 4 * (LATENCE + (8 * m) / q / DEBIT)];
  const R = repere(0, 10000, 0, 16, { x: 100, y: 120, l: 620, h: 350 });
  A['17-regle'] = titre('64 processes: strips or blocks?') + R.axes + Ch(suite(0, 10000, 20, (m) => R.p(m, e(m, 8)[0])), rouge, 7) + Ch(suite(0, 10000, 20, (m) => R.p(m, e(m, 8)[1])), bleu, 7) + Lg(R.X(2358), R.Y(0), R.X(2358), R.Y(e(2358, 8)[0]), gris, 4, '10 9') + Pt(...R.p(2358, e(2358, 8)[0]), encre, 12) +
    T(560, 175, 'strips', { c: rouge, s: 40, a: 'end' }) + T(720, 360, 'blocks', { c: bleu, s: 40, a: 'end' }) + rangees([0, 5, 10, 15].map((v) => [88, R.Y(v) + 11, v]), { a: 'end', s: 32 }) + rangees([[100, 510, '0'], [R.X(2358), 510, '2,400'], [R.X(10000), 510, '10,000']], { s: 32 }) + T(400, 565, 'nodes per side of the plate', { s: 36 }) + T(110, 108, 'exchange, µs (model)', { ...S, c: gris, s: 32 });
}
A['18-isend'] = titre('start, work, then wait') + Programme(60, 90, 680, 330, [[0, 'attente = [', bleu], [1, 'comm.Irecv(T[0], haut),', bleu], [1, 'comm.Irecv(T[-1], bas),', bleu], [1, 'comm.Isend(T[1], haut),', bleu], [1, 'comm.Isend(T[-2], bas)]', bleu], [0, 'MPI.Request.Waitall(attente)', rouge]], 34, 50) +
  rangees([[400, 475, 'the four calls return at once', bleu], [400, 525, 'Waitall: all have arrived', rouge]], { s: 38 }) + T(400, 580, 'in between, do not touch these rows', { s: 34 });
{
  const m = pas(1000, 64, BANDES), u = 72, x0 = 40, i = m.calcul * (13.625 / 15.625), b = m.calcul - i;
  A['19-recouvrir'] = titre('work while the edges travel') + T(x0, 125, 'one after the other: 9.7 µs', { ...S, s: 38 }) + barre(x0, 140, m.echange * u, 80, rouge, peche) + barre(x0 + m.echange * u, 140, m.calcul * u, 80, vert, menthe) + rangees([[x0 + (m.echange * u) / 2, 192, 'exchange', rouge], [x0 + m.echange * u + (m.calcul * u) / 2, 192, 'computing', vert]], { s: 36 }) +
    T(x0, 300, 'overlapped, at best: 6.1 µs', { ...S, s: 38 }) + barre(x0, 315, m.echange * u, 80, rouge, peche) + barre(x0, 405, i * u, 80, vert, menthe) + barre(x0 + i * u, 405, b * u, 80, violet, lilas) + rangees([[x0 + (m.echange * u) / 2, 367, 'exchange', rouge], [x0 + (i * u) / 2, 457, 'inside', vert]], { s: 36 }) + T(x0 + m.calcul * u + 18, 457, 'then the edge rows', { ...S, c: violet, s: 32 }) + T(400, 565, 'model, 64 strips, 1,000 × 1,000 nodes', { c: gris, s: 34 });
}
{ // observé sur notre ordinateur, 31 décembre 2026 (deux processus, Intel MPI, 15 lancements : 0 à 2 227 680 nombres sur 10 millions)
  const L = [['100,000 numbers: all', 1, vert], ['10 million: at most 2.3 million', 0.2228, rouge], ['10 million, with Testall: all', 1, vert]];
  A['20-avance'] = titre('arrived after one second of work', 42) + L.map(([t, v, c], i) => T(50, 135 + i * 140, t, { ...S, c, s: 38 }) + case_(50, 150 + i * 140, 700, 62, '#fff', gris) + (v ? `<rect x="50" y="${150 + i * 140}" width="${r(700 * v)}" height="62" rx="${v < 1 ? 0 : 5}" fill="${menthe}" stroke="${vert}" stroke-width="3"/>` : '')).join('') + T(400, 555, 'nothing moves during the work', { s: 38 });
}
{ // un processus deux fois plus lent
  const y0 = 440, u = 145, h2 = 8 / 7.5, x = (g, i) => 40 + g * 385 + i * 42;
  const g1 = Array.from({ length: 8 }, (_, i) => (i === 5 ? barre(x(0, i), y0 - 2 * u, 34, 2 * u, bleu, ciel) : barre(x(0, i), y0 - u, 34, u, vert, menthe) + barre(x(0, i), y0 - 2 * u, 34, u, rouge, peche))).join('');
  const g2 = Array.from({ length: 8 }, (_, i) => barre(x(1, i), y0 - h2 * u, 34, h2 * u, i === 5 ? bleu : vert, i === 5 ? ciel : menthe)).join('');
  A['21-lent'] = titre('the slowest one decides') + g1 + g2 + Lg(30, y0, 770, y0, encre, 4) + rangees([[205, 130, 'equal shares: 2'], [590, 130, 'adapted: 1.07']], { s: 38 }) + rangees([[40, 490, 'computing', vert], [280, 490, 'waiting', rouge], [480, 490, 'the slow process', bleu]], { a: 'start', s: 36 }) + T(400, 560, 'height: time for one step', { s: 36 });
}
{ // même plaque, 10 000 nœuds par côté, blocs ; pas() du simulateur
  const L = [1024, 4096, 16384, 65536].map((p) => [p, pas(10000, p, 1)]), u = 335 / 45, y0 = 470;
  A['22-echelle'] = titre('same plate, more processes') + L.map(([, m], i) => barre(80 + i * 175, y0 - m.calcul * u, 115, m.calcul * u, vert, menthe) + barre(80 + i * 175, y0 - (m.calcul + m.echange) * u, 115, m.echange * u, rouge, peche)).join('') + Lg(50, y0, 760, y0, encre, 4) +
    L.map(([, m], i) => T(137 + i * 175, y0 - (m.calcul + m.echange) * u - 14, (m.calcul + m.echange).toFixed(0) + ' µs', { s: 38 })).join('') + rangees(['1,024', '4,096', '16,384', '65,536'].map((v, i) => [137 + i * 175, y0 + 40, v]), { s: 34 }) + rangees([[420, 160, 'exchange', rouge], [420, 215, 'computing', vert]], { a: 'start', s: 40 }) + T(400, 570, 'one step, model, blocks', { c: gris, s: 34 });
}
A['23-pannes'] = titre('more machines, more failures') + [['1 machine', 'every 10 years', vert, menthe], ['8 machines', 'every 15 months', bleu, ciel], ['1,000 machines', 'every 88 hours', rouge, peche]].map(([a, b, c, f], i) => Bx(30, 105 + i * 135, 740, 115, f, c) + T(55, 176 + i * 135, a, { ...S, c, s: 42 }) + T(745, 176 + i * 135, b, { ...G, c, s: 42 })).join('') + T(400, 560, 'each one fails once every 10 years', { s: 38 });
{
  const X = (k) => 60 + k * 0.68, dr = (k) => Lg(X(k), 260, X(k), 165, vert, 6) + `<path d="M${r(X(k))} 165L${r(X(k) + 50)} 185L${r(X(k))} 205Z" fill="${vert}"/>`;
  A['24-point'] = titre('go back to the last checkpoint') + Lg(X(0), 260, X(750), 260, bleu, 9) + dr(300) + dr(600) + croix(X(750), 260, 22) + rangees([[X(0), 310, '0'], [X(300), 310, '300'], [X(600), 310, '600']], { s: 34 }) + T(X(750) + 30, 230, 'failure at 750', { ...S, c: rouge, s: 30 }) +
    Ch([[X(750), 290], [X(750), 345], [X(600), 345]], gris, 5) + Fl(X(600), 345, X(600), 394, gris, 5) + Lg(X(600), 405, X(1000), 405, vert, 9) + rangees([[X(1000) - 6, 455, '1,000'], [X(610), 455, 'restart']], { c: vert, s: 34 }) + rangees([[400, 520, '1. write point.tmp'], [400, 568, '2. rename it point.npz']], { s: 36 });
}
{
  const C = 1 / 6, M = 87.6, f = (w) => 100 * (C / w + w / (2 * M)), R = repere(0, 25, 0, 20, { x: 100, y: 110, l: 640, h: 370 });
  A['25-young'] = titre('not too many, not too few') + R.axes + Ch(suite(0.85, 24, 120, (w) => R.p(w, (100 * C) / w)), rouge, 4, '10 9') + Ch(suite(0, 24, 20, (w) => R.p(w, (100 * w) / (2 * M))), violet, 4, '10 9') + Ch(suite(0.9, 24, 160, (w) => R.p(w, f(w))), bleu, 8) + Pt(...R.p(1, f(1)), encre, 12) + Pt(...R.p(5.4, f(5.4)), encre, 13) + Pt(...R.p(24, f(24)), encre, 12) +
    rangees([[R.X(1) + 22, R.Y(17.2) + 6, '1 h: 17%'], [R.X(5), R.Y(9.6), '5.4 h: 6%'], [R.X(24) - 175, R.Y(14.4) - 12, '24 h: 14%']], { a: 'start', s: 36 }) + rangees([[R.X(13), R.Y(0.9) - 22, 'writing', rouge], [R.X(19.5), R.Y(7), 'steps redone', violet]], { s: 34 }) + rangees([0, 10, 20].map((v) => [88, R.Y(v) + 11, v]), { a: 'end', s: 32 }) + rangees([0, 6, 12, 18, 24].map((v) => [R.X(v), 520, v]), { s: 32 }) + T(400, 572, 'hours between two checkpoints', { s: 36 }) + T(120, 100, '% of time wasted', { ...S, c: gris, s: 30 });
}
{
  const y = (i) => 105 + i * 43;
  A['26-reponse'] = titre('cut, exchange, save') + Array.from({ length: 8 }, (_, i) => Bx(40, y(i), 250, 32, menthe, vert, 5)).join('') + Array.from({ length: 7 }, (_, i) => Lg(140, y(i) + 32, 140, y(i) + 43, rouge, 8) + Lg(190, y(i) + 32, 190, y(i) + 43, rouge, 8)).join('') + rangees([[165, 490, '8 strips of 20 GB', vert], [165, 535, '0.13 ms exchange', rouge], [165, 580, '1.4 s computing', vert]], { s: 34 }) +
    Bx(500, 110, 180, 180, menthe, rouge, 4) + Bx(490, 390, 55, 55, menthe, rouge, 4) + rangees([[590, 212, '360 nodes', encre], [590, 332, '10% exchange', rouge], [650, 429, '110 nodes', encre], [590, 490, '50% exchange', rouge]], { s: 34 }) + T(590, 580, 'model, 1 core each', { c: gris, s: 32 });
}

export default Object.fromEntries(Object.entries(A).sort());
