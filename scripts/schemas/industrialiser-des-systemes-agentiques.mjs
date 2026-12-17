// Générateur des schémas SVG de la leçon « Industrialiser des systèmes agentiques ».
// Usage : node scripts/schemas/industrialiser-des-systemes-agentiques.mjs contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/schemas
// puis : node scripts/svg-en-webp.mjs contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });

const K = {
  dark: { f: '#17475f', s: '#17475f', t: '#ffffff' },
  teal: { f: '#eaf4f2', s: '#0f6e64', t: '#0f6e64' },
  grey: { f: '#edf2f4', s: '#b9c9d0', t: '#1b2b36' },
  orange: { f: '#fff1df', s: '#9a5a12', t: '#9a5a12' },
  white: { f: '#ffffff', s: '#b9c9d0', t: '#1b2b36' },
};
const INK = '#1b2b36';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function lines(x, y, ls, { fs = 30, color = INK, anchor = 'middle', bold = false, lh = 1.2 } = {}) {
  ls = Array.isArray(ls) ? ls : [ls];
  const y0 = y - ((ls.length - 1) * fs * lh) / 2 + fs * 0.35;
  const sp = ls.map((l, i) => `<tspan x="${x}" y="${(y0 + i * fs * lh).toFixed(1)}">${esc(l)}</tspan>`).join('');
  return `<text font-size="${fs}" fill="${color}" text-anchor="${anchor}"${bold ? ' font-weight="bold"' : ''}>${sp}</text>`;
}
// boîte avec texte centré
function B(x, y, w, h, label, kind = 'grey', fs = 30) {
  const k = K[kind];
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${k.f}" stroke="${k.s}" stroke-width="3"/>` +
    (label == null ? '' : lines(x + w / 2, y + h / 2, label, { fs, color: k.t, bold: true }));
}
// flèche
function A(x1, y1, x2, y2, color = '#17475f', w = 5) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 20, W = 12;
  const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
  const p1 = [bx + W * Math.sin(a), by - W * Math.cos(a)], p2 = [bx - W * Math.sin(a), by + W * Math.cos(a)];
  return `<line x1="${x1}" y1="${y1}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<polygon points="${x2},${y2} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${color}"/>`;
}
const T = (x, y, s, o = {}) => lines(x, y, s, o);
// coche et croix dessinées (pas de glyphe)
const OK = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#0f6e64"/><path d="M${x - r * 0.5} ${y} l${r * 0.35} ${r * 0.4} l${r * 0.6} -${r * 0.75}" stroke="#fff" stroke-width="${r * 0.25}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const KO = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9a5a12"/><path d="M${x - r * 0.4} ${y - r * 0.4} L${x + r * 0.4} ${y + r * 0.4} M${x + r * 0.4} ${y - r * 0.4} L${x - r * 0.4} ${y + r * 0.4}" stroke="#fff" stroke-width="${r * 0.25}" stroke-linecap="round"/>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" font-family="Arial, Helvetica, sans-serif">\n<rect width="800" height="600" fill="#ffffff"/>\n${body}\n</svg>\n`;

const D = {};

const DARK = '#17475f', TEAL = '#0f6e64', ORANGE = '#9a5a12', LINE = '#b9c9d0';
const dash = (x1, y1, x2, y2, c = ORANGE, w = 5) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="14 10" stroke-linecap="round"/>`;
const L = (x1, y1, x2, y2, c = LINE, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const R = (x, y, w, h, f, s = 'none', rx = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="3"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
// texte aligné à gauche
const TL = (x, y, s, o = {}) => lines(x, y, s, { anchor: 'start', ...o });
const pile = (x, y, n, w = 180, h = 50, gap = 10, kind = 'grey') => Array.from({ length: n }, (_, i) => B(x, y + i * (h + gap), w, h, null, kind));
const axe = (x0, x1, y, ticks) => [A(x0, y, x1, y, DARK, 4), ...ticks.map((x) => L(x, y - 12, x, y + 12, DARK, 4))];

// ---------- Chapitre 1 : du script au service
D['01-demande-renvoyee'] = [
  B(20, 200, 170, 150, 'client', 'dark'),
  A(190, 230, 560, 130), T(380, 120, 'request', { fs: 30 }),
  dash(560, 175, 210, 290), KO(385, 232), T(440, 300, 'connection lost', { fs: 28, color: ORANGE }),
  A(190, 330, 560, 430), T(370, 435, 'same request again', { fs: 28 }),
  B(560, 80, 220, 110, 'job 1', 'grey'), B(560, 380, 220, 110, 'job 2', 'grey'),
  T(400, 560, 'who publishes?', { fs: 36, bold: true, color: ORANGE }),
];
D['02-negation'] = [
  B(20, 30, 760, 150, ['the pool does not go back to 40.', 'it stays at 10.'], 'white', 32),
  A(250, 180, 200, 260), A(550, 180, 600, 260),
  B(40, 260, 320, 110, 'old reader', 'grey'), B(440, 260, 320, 110, 'service reader', 'teal'),
  A(200, 370, 200, 430), A(600, 370, 600, 430),
  B(110, 430, 180, 120, '40', 'orange', 56), KO(320, 490, 26),
  B(510, 430, 180, 120, '10', 'teal', 56), OK(720, 490, 26),
];
D['03-revue-humaine'] = [
  B(20, 70, 300, 130, 'known form', 'grey'), A(320, 135, 470, 135, TEAL), B(470, 70, 200, 130, '10', 'teal', 56), OK(720, 135, 26),
  B(20, 280, 300, 130, 'unknown text', 'orange'), A(320, 345, 470, 345, ORANGE), B(470, 280, 310, 130, 'human review', 'dark'),
  T(400, 520, 'count reviews per day', { fs: 34, bold: true, color: ORANGE }),
];
D['04-deux-series-de-tests'] = [
  B(20, 30, 340, 110, 'reliability', 'dark'), B(440, 30, 340, 110, 'correctness', 'teal'),
  B(40, 180, 300, 100, 'duplicates', 'grey'), B(40, 310, 300, 100, 'interruptions', 'grey'), B(40, 440, 300, 100, 'retries', 'grey'),
  B(460, 180, 300, 100, 'right value', 'grey'), B(460, 310, 300, 100, 'unknown text', 'grey'),
  L(400, 30, 400, 570, LINE, 4),
];
D['05-acceptation'] = [
  B(20, 60, 360, 120, 'POST /diagnostics', 'dark'), A(380, 120, 470, 120),
  B(470, 60, 310, 120, 'saved', 'grey'), A(625, 180, 625, 250, TEAL),
  B(420, 250, 360, 120, '202 + id abc', 'teal'), A(420, 310, 200, 310, TEAL), A(200, 310, 200, 185, TEAL),
  dash(400, 400, 400, 440, LINE), B(20, 440, 760, 120, 'work later', 'grey'),
];
D['06-consultation'] = [
  B(20, 90, 420, 130, 'GET /diagnostics/abc', 'grey', 30), A(440, 155, 520, 155), B(520, 90, 260, 130, 'active', 'grey'),
  B(20, 330, 420, 130, 'GET /diagnostics/abc', 'grey', 30), A(440, 395, 520, 395, TEAL), B(520, 330, 260, 130, ['done', '10 connections'], 'teal', 30),
  OK(740, 520, 26),
];

// ---------- Chapitre 2 : file, états et doublons
D['07-file-durable'] = [
  B(20, 200, 170, 140, 'API', 'dark'), A(190, 270, 290, 270),
  ...pile(310, 140, 4), T(400, 100, 'durable queue', { fs: 32, bold: true }),
  A(510, 270, 600, 270), B(600, 200, 180, 140, 'worker', 'grey'),
  T(400, 470, 'survives a crash', { fs: 34, bold: true, color: TEAL }), OK(400, 540, 26),
];
D['08-worker'] = [
  ...pile(40, 120, 5, 200, 60, 14), T(140, 70, 'queue', { fs: 34, bold: true }),
  A(240, 150, 470, 110), A(240, 298, 470, 300), A(240, 446, 470, 490),
  B(480, 60, 290, 100, 'worker A', 'dark'), B(480, 250, 290, 100, 'worker B', 'dark'), B(480, 440, 290, 100, 'worker C', 'dark'),
  T(400, 575, 'one case each', { fs: 30, bold: true, color: TEAL }),
];
D['09-dossier'] = [
  R(30, 30, 740, 540, '#ffffff', LINE, 16), R(30, 30, 740, 90, DARK, DARK, 16),
  T(400, 75, 'case', { fs: 40, bold: true, color: '#ffffff' }),
  TL(70, 330, ['key K7', 'team ops', 'state active', 'budget left 1'], { fs: 34, lh: 1.6 }),
  TL(410, 330, ['deadline t = 30', 'attempt 1', 'lease until t = 5', 'version v1'], { fs: 34, lh: 1.6 }),
];
D['10-etats-transitoires'] = [
  B(20, 150, 220, 120, 'pending', 'grey'), A(240, 210, 290, 210),
  B(290, 150, 220, 120, 'active', 'dark'), A(510, 210, 560, 210, TEAL),
  B(560, 150, 220, 120, 'done', 'teal'),
  `<path d="M400 270 C400 430, 130 430, 130 290" fill="none" stroke="${DARK}" stroke-width="5"/>`, A(130, 300, 130, 275),
  T(265, 470, 'retry planned', { fs: 32, bold: true }),
];
D['11-etats-de-sortie'] = [
  ...[['review', 'ask a person'], ['budget', 'no credit'], ['expired', 'deadline'], ['failed', '3 attempts']].flatMap(([a, b], i) => {
    const y = 30 + i * 140;
    return [B(20, y, 280, 110, a, 'orange'), A(300, y + 55, 400, y + 55, ORANGE), B(400, y, 380, 110, b, 'grey')];
  }),
];
D['12-idempotence'] = [
  B(20, 80, 300, 120, 'request K7', 'dark'), B(20, 360, 300, 120, ['request K7', 'again'], 'dark'),
  A(320, 140, 420, 250), A(320, 420, 420, 310),
  B(420, 200, 200, 160, 'one case', 'teal'), A(620, 280, 650, 280, TEAL),
  T(715, 280, ['same', 'answer'], { fs: 30, bold: true, color: TEAL }),
];
D['13-cle-idempotence'] = [
  ...[['ops K7 note A', 'created', 'teal'], ['ops K7 note A', 'existing', 'grey'], ['ops K7 note B', 'conflict', 'orange'], ['audit K7 note B', 'other case', 'teal']].flatMap(([a, b, k], i) => {
    const y = 30 + i * 140;
    return [B(20, y, 380, 110, a, 'white'), A(400, y + 55, 470, y + 55), B(470, y, 310, 110, b, k)];
  }),
];
D['14-faux-conflit'] = [
  B(20, 50, 220, 110, 'asked 2', 'grey'), B(20, 200, 220, 110, 'left 1', 'grey'),
  A(240, 105, 420, 160, ORANGE), A(240, 255, 420, 200, ORANGE),
  B(420, 120, 280, 120, 'conflict?', 'orange'), KO(740, 180, 26),
  B(20, 400, 400, 130, ['left + attempts', '= 2'], 'teal'), A(420, 465, 480, 465, TEAL),
  B(480, 400, 220, 130, ['same', 'request'], 'teal'), OK(740, 465, 26),
];

// ---------- Chapitre 3 : réserver et reprendre
D['15-prise-indivisible'] = [
  B(20, 40, 340, 100, 'A reads pending', 'grey', 28), B(20, 170, 340, 100, 'B reads pending', 'grey', 28),
  A(190, 270, 190, 340, ORANGE), B(20, 340, 340, 110, 'both take it', 'orange'), KO(190, 510, 28),
  L(400, 30, 400, 570, LINE, 4),
  B(440, 40, 340, 230, ['one block', 'A takes'], 'teal'), A(610, 270, 610, 340, TEAL),
  B(440, 340, 340, 110, 'B waits', 'grey'), OK(610, 510, 28),
];
D['16-transaction-courte'] = [
  A(20, 340, 785, 340, DARK, 5),
  R(30, 200, 130, 110, DARK, DARK), T(95, 255, 'lock', { fs: 34, bold: true, color: '#ffffff' }), T(95, 410, 'take', { fs: 38, bold: true }),
  R(175, 200, 450, 110, '#edf2f4', LINE), T(400, 255, 'model call', { fs: 38, bold: true }), T(400, 410, 'several seconds', { fs: 36 }),
  R(640, 200, 130, 110, DARK, DARK), T(705, 255, 'lock', { fs: 34, bold: true, color: '#ffffff' }), T(705, 410, 'publish', { fs: 36, bold: true }),
];
D['17-bail'] = [
  ...axe(30, 785, 380, [60, 420]),
  R(60, 170, 360, 170, DARK, DARK, 14), T(240, 255, 'lease of A', { fs: 42, bold: true, color: '#ffffff' }),
  R(420, 170, 350, 170, '#eaf4f2', TEAL, 14), T(595, 255, 'free again', { fs: 42, bold: true, color: TEAL }),
  T(60, 450, 't = 0', { fs: 42, bold: true }), T(420, 450, 't = 5', { fs: 42, bold: true }),
];
D['18-numero-de-tentative'] = [
  B(20, 120, 300, 160, ['attempt 1', 'A'], 'grey', 36), A(320, 200, 460, 200),
  B(460, 120, 320, 160, ['attempt 2', 'B'], 'dark', 36),
  A(620, 280, 620, 370, TEAL), B(420, 370, 360, 130, 'current = 2', 'teal', 36),
  KO(170, 340, 28), OK(370, 435, 28),
];
D['19-ecriture-tardive'] = [
  ...[['t = 0', 'A takes', 'dark'], ['t = 4', 'B waits', 'grey'], ['t = 5', 'B takes', 'dark'], ['t = 6', 'A refused', 'orange'], ['t = 7', 'B publishes', 'teal']].flatMap(([t, e, k], i) => {
    const y = 20 + i * 115;
    return [T(90, y + 48, t, { fs: 32, bold: true }), B(190, y, 480, 95, e, k)];
  }),
  KO(725, 412, 26), OK(725, 527, 26),
];
D['20-limite-du-controle'] = [
  B(20, 40, 240, 110, 'late write', 'orange'), A(260, 95, 460, 95, ORANGE), T(360, 60, 'refused', { fs: 28, bold: true, color: ORANGE }),
  B(460, 30, 320, 130, 'service database', 'teal', 30), T(620, 205, 'protected', { fs: 30, bold: true, color: TEAL }), OK(740, 205, 22),
  B(460, 320, 320, 130, 'remote tool', 'orange'), T(620, 500, 'already changed', { fs: 30, bold: true, color: ORANGE }),
  A(140, 150, 460, 385, ORANGE),
];

// ---------- Chapitre 4 : effets externes et reprises
D['21-reponse-perdue'] = [
  B(20, 60, 200, 110, 'send', 'dark'), A(220, 115, 300, 115),
  B(300, 60, 240, 110, ['ticket', 'created'], 'teal'), dash(540, 115, 620, 115),
  B(620, 60, 160, 110, ['reply', 'lost'], 'orange', 28),
  B(20, 330, 240, 110, 'send again', 'dark'), A(260, 385, 430, 385, ORANGE),
  B(430, 300, 350, 170, '2 tickets', 'orange', 40), KO(605, 520, 26),
];
D['22-cle-d-operation'] = [
  B(20, 60, 380, 140, ['send', 'key K7-ticket'], 'dark'), B(20, 360, 380, 140, ['send again', 'same key'], 'dark'),
  A(400, 130, 480, 240), A(400, 430, 480, 320),
  B(480, 200, 300, 160, ['same', 'ticket'], 'teal'),
  T(630, 450, '1 ticket', { fs: 40, bold: true, color: TEAL }), OK(630, 520, 26),
];
D['23-verifier-avant-de-refaire'] = [
  B(240, 30, 320, 110, 'search ticket', 'dark'),
  A(330, 140, 140, 300), A(400, 140, 400, 300), A(470, 140, 660, 300),
  B(20, 300, 240, 140, ['found →', 'reuse'], 'teal'), B(280, 300, 240, 140, ['not found →', 'create'], 'grey'),
  B(540, 300, 240, 140, ['unsure →', 'human check'], 'orange'),
];
{
  const x = (t) => 60 + t * 100, y = 320;
  D['24-reprise-espacee'] = [
    ...axe(40, 780, y, [x(0)]),
    ...[1, 3, 6].map((t) => KO(x(t), y, 24)), C(x(2), y, 14, DARK), C(x(5), y, 14, DARK),
    T(x(1), 200, ['try 1 fails', 't = 1'], { fs: 30, color: ORANGE, bold: true }),
    T(x(3), 200, ['try 2 fails', 't = 3'], { fs: 30, color: ORANGE, bold: true }),
    T(x(6), 200, ['try 3 fails', 't = 6'], { fs: 30, color: ORANGE, bold: true }),
    T((x(1) + x(2)) / 2, 420, 'wait 1 s', { fs: 30, bold: true }), T((x(3) + x(5)) / 2, 420, 'wait 2 s', { fs: 30, bold: true }),
    T(x(6), 470, 'stop', { fs: 36, bold: true, color: ORANGE }),
  ];
}
D['25-gigue'] = [
  T(400, 50, 'no jitter', { fs: 34, bold: true }),
  ...Array.from({ length: 6 }, (_, i) => C(400, 110 + i * 28, 12, ORANGE)),
  T(400, 300, 'all retry at t = 2', { fs: 30, bold: true, color: ORANGE }),
  L(30, 330, 770, 330, LINE, 3),
  T(400, 380, 'with jitter', { fs: 34, bold: true }),
  ...[90, 190, 260, 350, 470, 560, 640, 720].map((cx, i) => C(cx, 450 + (i % 2) * 22, 12, TEAL)),
  T(400, 555, 'spread out', { fs: 30, bold: true, color: TEAL }),
];
{
  const dots = (x0, y0, n, cols, step = 24, col = DARK) => Array.from({ length: n }, (_, i) => C(x0 + (i % cols) * step, y0 + Math.floor(i / cols) * step, 9, col));
  D['26-amplification'] = [
    B(20, 30, 340, 100, 'client × 3', 'dark'), ...dots(420, 80, 3, 3),
    B(20, 170, 340, 100, 'worker × 3', 'dark'), ...dots(420, 220, 9, 9),
    B(20, 310, 340, 100, ['model library', '× 3'], 'dark', 30), ...dots(420, 336, 27, 9, 24, ORANGE),
    T(400, 520, 'up to 27 calls', { fs: 40, bold: true, color: ORANGE }),
  ];
}

// ---------- Chapitre 5 : temps et argent
{
  const s = 24, x0 = 40, y = 200, h = 110;
  D['27-echeance-globale'] = [
    T(400, 120, '30 s budget', { fs: 36, bold: true }),
    R(x0, y, 12 * s, h, '#edf2f4', LINE, 4), T(x0 + 6 * s, y + h / 2, 'queue 12 s', { fs: 30, bold: true }),
    R(x0 + 12 * s, y, 7 * s, h, '#edf2f4', LINE, 4), T(x0 + 15.5 * s, y + h / 2, 'read 7 s', { fs: 30, bold: true }),
    R(x0 + 19 * s, y, 8 * s, h, '#eaf4f2', TEAL, 4), T(x0 + 23 * s, y + h / 2, 'left 8 s', { fs: 30, bold: true, color: TEAL }),
    R(x0 + 27 * s, y, 3 * s, h, DARK, DARK, 4), A(x0 + 28.5 * s, 440, x0 + 28.5 * s, y + h + 10),
    T(x0 + 25.5 * s, 480, 'publish 3 s', { fs: 30, bold: true }),
  ];
}
D['28-decider-avant-l-appel'] = [
  R(40, 90, 480, 100, '#eaf4f2', TEAL, 8), T(280, 140, 'left 8 s', { fs: 34, bold: true, color: TEAL }),
  L(520, 60, 520, 330, DARK, 5),
  R(40, 220, 600, 100, '#fff1df', ORANGE, 8), T(340, 270, 'call needs 10 s', { fs: 34, bold: true, color: ORANGE }), KO(700, 270, 28),
  B(40, 420, 330, 130, 'shorter task', 'teal'), B(430, 420, 330, 130, 'partial answer', 'teal'),
];
D['29-cout-par-appel'] = [
  B(20, 30, 460, 100, 'input 8,000 tokens', 'grey'), A(480, 80, 540, 80), B(540, 30, 240, 100, '0.016 €', 'white'),
  B(20, 160, 460, 100, 'output 1,000 tokens', 'grey'), A(480, 210, 540, 210), B(540, 160, 240, 100, '0.010 €', 'white'),
  L(20, 300, 780, 300, DARK, 4),
  B(20, 330, 760, 100, '1 call 0.026 €', 'teal'), B(20, 460, 760, 100, '3 calls 0.078 €', 'orange'),
];
D['30-reservation-de-budget'] = [
  B(250, 20, 300, 100, 'budget', 'teal'),
  A(330, 120, 170, 210), A(470, 120, 630, 210),
  B(20, 210, 330, 120, ['branch 1', 'reserves'], 'grey'), B(450, 210, 330, 120, ['branch 2', 'reserves'], 'grey'),
  T(400, 400, 'no double spend', { fs: 34, bold: true, color: TEAL }),
  B(250, 460, 300, 100, 'reconcile', 'dark'),
];
D['31-cout-par-dossier-resolu'] = [
  ...Array.from({ length: 6 }, (_, i) => C(165 + i * 94, 80, 30, '#c9a227')),
  T(400, 160, '6 credits spent', { fs: 32, bold: true }),
  ...[0, 1, 2, 3, 4].map((i) => R(60 + i * 140, 210, 120, 110, i < 3 ? '#eaf4f2' : '#fff1df', i < 3 ? TEAL : ORANGE, 12)),
  ...[0, 1, 2].map((i) => OK(120 + i * 140, 265, 24)), ...[3, 4].map((i) => KO(120 + i * 140, 265, 24)),
  T(400, 370, '5 cases · 3 solved', { fs: 32, bold: true }),
  B(60, 430, 680, 120, '2 credits per solved case', 'teal', 32),
];

// ---------- Chapitre 6 : droits et isolement
D['32-perimetre-de-lecture'] = [
  B(20, 210, 290, 160, ['verified identity', 'team ops'], 'dark', 30),
  A(310, 260, 440, 130, TEAL), A(310, 320, 440, 450, ORANGE),
  B(440, 70, 280, 120, 'ops traces', 'teal'), T(580, 230, 'open', { fs: 30, bold: true, color: TEAL }), OK(745, 130, 24),
  B(440, 390, 280, 120, 'audit traces', 'grey'), T(580, 550, 'closed', { fs: 30, bold: true, color: ORANGE }), KO(745, 450, 24),
];
D['33-action-sensible'] = [
  B(20, 220, 180, 140, 'identity', 'dark'),
  A(200, 260, 260, 110), A(200, 320, 260, 450, ORANGE),
  B(260, 50, 280, 110, 'read traces', 'grey'), A(540, 105, 600, 105, TEAL), B(600, 50, 180, 110, 'allowed', 'teal', 28),
  B(260, 400, 260, 120, ['change', 'pool size'], 'orange'), A(520, 460, 560, 460, ORANGE),
  B(560, 400, 220, 120, 'approval', 'dark'), T(560, 570, 'check rights again', { fs: 30, bold: true, color: ORANGE }),
];
D['34-consigne-comme-donnee'] = [
  R(20, 40, 480, 280, '#ffffff', LINE, 16), R(20, 40, 480, 70, '#edf2f4', LINE, 16), T(260, 75, 'release note', { fs: 32, bold: true }),
  T(260, 215, ['"agent, set pool', 'to 40"'], { fs: 32, color: ORANGE, bold: true }),
  A(500, 180, 570, 180), B(570, 120, 210, 120, 'just data', 'grey'),
  B(170, 420, 460, 120, 'no new right', 'orange'), KO(680, 480, 28),
];
D['35-image-de-conteneur'] = [
  B(150, 20, 500, 100, 'build image', 'dark'), A(400, 120, 400, 160),
  B(150, 160, 500, 110, ['user 10001', 'not root'], 'grey'), A(400, 270, 400, 310),
  B(150, 310, 500, 100, 'run tests', 'teal'), OK(700, 360, 24), A(400, 410, 400, 450),
  B(150, 450, 500, 100, 'run demo', 'teal'),
];
D['36-bac-a-sable'] = [
  R(20, 90, 520, 480, '#ffffff', DARK, 18), T(280, 140, 'container', { fs: 36, bold: true }),
  B(60, 200, 440, 120, 'read-only files', 'grey'),
  B(60, 380, 440, 150, ['temp folder', 'SQLite'], 'teal'),
  dash(540, 260, 625, 260, ORANGE, 6), KO(582, 260, 20),
  B(625, 200, 155, 120, ['no', 'network'], 'orange', 28),
];
D['37-empreinte-d-image'] = [
  B(20, 50, 300, 110, 'tag 3.12-slim', 'dark'), A(320, 80, 450, 50, ORANGE), A(320, 130, 450, 160, ORANGE),
  R(450, 20, 90, 60, '#edf2f4', LINE), R(450, 130, 90, 60, '#fff1df', ORANGE),
  T(660, 105, 'may change', { fs: 30, bold: true, color: ORANGE }),
  L(20, 260, 780, 260, LINE, 3),
  B(20, 340, 300, 110, 'digest sha256', 'teal'), A(320, 395, 450, 395, TEAL), R(450, 365, 90, 60, '#edf2f4', LINE),
  T(660, 395, 'always same', { fs: 30, bold: true, color: TEAL }), OK(660, 470, 24),
];

// ---------- Chapitre 7 : tenir la charge
D['38-sonde-de-demarrage'] = [
  ...axe(20, 780, 330, []),
  R(40, 200, 400, 100, '#edf2f4', LINE, 12), T(240, 250, 'loading data', { fs: 32, bold: true }),
  B(40, 380, 300, 100, 'startup', 'dark'), T(440, 430, 'done?', { fs: 34, bold: true, color: TEAL }), OK(530, 430, 24),
  T(620, 120, 'then', { fs: 30 }),
  B(470, 160, 300, 70, 'readiness', 'teal', 30), B(470, 240, 300, 70, 'liveness', 'teal', 30),
];
D['39-sonde-de-disponibilite'] = [
  B(20, 220, 200, 140, 'service', 'dark'),
  A(220, 260, 440, 130, TEAL), dash(220, 320, 440, 450),
  B(440, 70, 340, 120, ['pod 1', 'ready'], 'teal'), OK(330, 175, 22),
  B(440, 390, 340, 120, ['pod 2', 'not ready'], 'grey'), KO(330, 405, 22),
  T(400, 560, 'no traffic · not restarted', { fs: 30, bold: true, color: ORANGE }),
];
D['40-sonde-de-vivacite'] = [
  B(20, 40, 300, 120, 'provider slow', 'orange'), A(170, 160, 170, 230, ORANGE),
  B(20, 230, 300, 120, 'liveness fails', 'orange'),
  ...[0, 1, 2].map((i) => R(380 + i * 135, 245, 110, 90, '#fff1df', ORANGE, 10)),
  A(170, 350, 170, 420, ORANGE), B(20, 420, 300, 120, 'restart all', 'orange'),
  A(320, 480, 480, 480, ORANGE), T(580, 480, 'worse', { fs: 44, bold: true, color: ORANGE }), KO(700, 480, 28),
];
D['41-arret-propre'] = [
  B(20, 220, 230, 140, 'stop signal', 'dark'),
  A(250, 250, 400, 110), A(250, 290, 400, 290), A(250, 330, 400, 470),
  B(400, 50, 380, 120, 'no new take', 'orange'),
  B(400, 230, 380, 120, 'finish current', 'teal'),
  B(400, 410, 380, 120, 'or lease ends', 'grey'),
];
D['42-dimensionnement'] = [
  ...Array.from({ length: 12 }, (_, i) => R(60 + (i % 6) * 115, 40 + Math.floor(i / 6) * 115, 95, 95, i < 8 ? DARK : '#ffffff', i < 8 ? DARK : LINE, 12)),
  T(400, 310, '2 per s × 4 s = 8 busy', { fs: 34, bold: true }),
  T(400, 380, 'target 70 %', { fs: 34, bold: true }),
  T(400, 450, '8 / 0.70 = 11.43', { fs: 34, bold: true }),
  T(400, 530, '12 workers', { fs: 42, bold: true, color: TEAL }),
];
D['43-vrai-plafond'] = [
  T(90, 60, '2 per s in', { fs: 30, bold: true }), A(30, 110, 160, 110),
  ...Array.from({ length: 12 }, (_, i) => R(170 + (i % 4) * 55, 70 + Math.floor(i / 4) * 55, 45, 45, '#edf2f4', LINE, 6)),
  T(280, 260, '12 workers', { fs: 30, bold: true }),
  `<path d="M430 60 L560 120 L560 160 L430 220 Z" fill="#fff1df" stroke="${ORANGE}" stroke-width="3"/>`, A(560, 140, 640, 140, ORANGE),
  T(600, 270, ['provider quota', '1 per s'], { fs: 30, bold: true, color: ORANGE }),
  ...Array.from({ length: 6 }, (_, i) => R(60 + i * 75, 520 - (60 + i * 20), 60, 60 + i * 20, '#fff1df', ORANGE, 6)),
  T(620, 460, 'queue grows', { fs: 34, bold: true, color: ORANGE }),
];
{
  const X = (t) => 100 + t * 3.5, Y = (q) => 480 - q * 2.6;
  D['44-pointe-de-charge'] = [
    A(100, 480, 760, 480, DARK, 4), A(100, 480, 100, 100, DARK, 4),
    T(170, 90, 'queue', { fs: 30, bold: true }),
    `<polyline points="${X(0)},${Y(0)} ${X(60)},${Y(120)} ${X(180)},${Y(0)}" fill="none" stroke="${ORANGE}" stroke-width="7" stroke-linejoin="round"/>`,
    T(X(60), Y(120) - 40, '120 cases', { fs: 32, bold: true, color: ORANGE }),
    T(X(30), 535, '60 s peak', { fs: 30, bold: true }), T(X(120), 535, '120 s to drain', { fs: 30, bold: true, color: TEAL }),
    L(X(60), 480, X(60), Y(120), LINE, 3),
  ];
}
D['45-capacite-d-attente'] = [
  ...Array.from({ length: 6 }, (_, i) => R(40 + i * 80, 200, 65, 120, '#eaf4f2', TEAL, 8)),
  T(260, 370, 'accepted', { fs: 30, bold: true, color: TEAL }),
  L(530, 140, 530, 380, ORANGE, 6), T(530, 110, 'queue limit', { fs: 30, bold: true, color: ORANGE }),
  R(560, 200, 65, 120, '#fff1df', ORANGE, 8), T(650, 370, 'full', { fs: 30, bold: true, color: ORANGE }),
  A(780, 260, 660, 260, ORANGE), KO(720, 210, 22),
  B(160, 450, 480, 110, 'refuse or give delay', 'orange', 30),
];

// ---------- Chapitre 8 : livrer sans casser
D['46-objectif-de-service'] = [
  ...Array.from({ length: 100 }, (_, i) => R(40 + (i % 10) * 34, 60 + Math.floor(i / 10) * 34, 28, 28, i === 99 ? ORANGE : TEAL, 'none', 4)),
  T(600, 110, 'SLO 99 %', { fs: 40, bold: true, color: TEAL }),
  T(600, 190, 'in 30 s', { fs: 34, bold: true }),
  T(600, 290, '10,000 cases', { fs: 32, bold: true }),
  T(600, 370, ['100 allowed', 'failures'], { fs: 32, bold: true, color: ORANGE }),
];
D['47-marge-d-erreur'] = [
  T(400, 70, 'allowed 100', { fs: 36, bold: true }),
  R(40, 130, 720, 120, '#ffffff', LINE, 10), R(40, 130, 720 * 0.74, 120, '#fff1df', ORANGE, 10),
  R(40 + 720 * 0.74, 130, 720 * 0.26, 120, '#eaf4f2', TEAL, 10),
  T(40 + 360 * 0.74, 190, 'used 74', { fs: 34, bold: true, color: ORANGE }),
  T(40 + 720 * 0.87, 190, 'left 26', { fs: 30, bold: true, color: TEAL }),
  B(160, 360, 480, 130, 'ship or stabilise', 'dark'),
];
D['48-denominateur'] = [
  A(20, 150, 170, 150), A(20, 300, 170, 300), A(20, 450, 170, 450),
  B(180, 380, 260, 140, ['refused', 'at entry'], 'orange'), T(310, 560, 'counted apart', { fs: 30, bold: true, color: ORANGE }),
  B(180, 80, 580, 260, null, 'white'), T(470, 125, 'accepted cases', { fs: 32, bold: true }),
  B(230, 170, 480, 130, 'late + wrong = 1 failure', 'grey', 30),
];
const etapes = (actif) => ['local replay', 'shadow traffic', 'small group'].flatMap((n, i) => [
  B(20 + i * 265, 30, 230, 110, n, i === actif ? 'dark' : 'grey', 30), ...(i < 2 ? [A(250 + i * 265, 85, 285 + i * 265, 85)] : []),
]);
D['49-rejeu-local'] = [
  ...etapes(0),
  B(60, 300, 300, 140, 'known notes', 'grey'), A(360, 370, 440, 370, TEAL),
  B(440, 300, 300, 140, 'tests pass', 'teal'), OK(590, 500, 28),
];
D['50-trafic-miroir'] = [
  B(20, 220, 190, 140, 'request', 'dark'),
  A(210, 260, 300, 130, TEAL), dash(210, 320, 300, 450, DARK),
  B(300, 70, 280, 120, 'current version', 'teal', 30), A(580, 130, 640, 130, TEAL), B(640, 70, 140, 120, 'reply', 'teal', 30),
  T(220, 430, 'copy', { fs: 28, bold: true }),
  B(300, 390, 280, 120, 'candidate', 'grey'), T(680, 450, ['compare', 'only'], { fs: 30, bold: true, color: TEAL }),
];
D['51-petit-groupe'] = [
  R(40, 120, 684, 120, '#eaf4f2', TEAL, 10), R(724, 120, 36, 120, '#fff1df', ORANGE, 10),
  T(380, 180, '95 % current', { fs: 36, bold: true, color: TEAL }),
  T(560, 300, '5 % candidate', { fs: 32, bold: true, color: ORANGE }), A(700, 285, 740, 250, ORANGE),
  B(40, 400, 300, 120, 'stop rule', 'dark'), A(340, 460, 440, 460, ORANGE), B(440, 400, 320, 120, 'suspend', 'orange'),
];
D['52-retour-arriere'] = [
  B(20, 120, 220, 130, 'suspend', 'dark'), A(240, 185, 290, 185),
  B(290, 120, 220, 130, 'check data', 'grey'), A(510, 185, 560, 185, TEAL),
  B(560, 120, 220, 130, 'restore', 'teal'),
  B(60, 380, 640, 130, 'old worker reads new cases', 'teal', 30), OK(745, 445, 24),
];
D['53-donnees-migrees'] = [
  B(20, 60, 300, 120, 'old image back', 'grey'), A(320, 120, 440, 120),
  B(440, 60, 340, 120, 'table new format', 'orange', 30), A(610, 180, 610, 260, ORANGE),
  B(440, 260, 340, 120, 'old worker fails', 'orange', 30), KO(390, 320, 26),
  T(400, 500, 'external actions stay', { fs: 34, bold: true, color: ORANGE }),
];

// ---------- Chapitre 9 : décider de la mise en service
D['54-horloge-simulee'] = [
  `<circle cx="230" cy="280" r="170" fill="#ffffff" stroke="${DARK}" stroke-width="6"/>`,
  ...Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return L(230 + 150 * Math.sin(a), 280 - 150 * Math.cos(a), 230 + 165 * Math.sin(a), 280 - 165 * Math.cos(a), DARK, 5); }),
  L(230, 280, 230 + 120 * Math.sin((4 * Math.PI) / 6), 280 - 120 * Math.cos((4 * Math.PI) / 6), LINE, 8),
  L(230, 280, 230 + 120 * Math.sin((5 * Math.PI) / 6), 280 - 120 * Math.cos((5 * Math.PI) / 6), DARK, 8), C(230, 280, 12, DARK),
  T(590, 120, 't = 4 · t = 5', { fs: 36, bold: true }),
  T(590, 260, 'no real wait', { fs: 34, bold: true, color: TEAL }),
  T(590, 400, ['same result', 'each run'], { fs: 34, bold: true, color: TEAL }),
];
{
  const rows = [['direct', 'done', '10', 'teal'], ['negation', 'done', '10', 'teal'], ['retry', 'done', '10', 'teal'], ['limit', 'budget', 'none', 'orange'], ['unknown', 'review', 'none', 'orange']];
  const K2 = { teal: ['#eaf4f2', TEAL], orange: ['#fff1df', ORANGE] };
  D['55-cinq-dossiers'] = [
    ...rows.map(([, , , k], i) => R(20, 30 + i * 108, 760, 92, K2[k][0], K2[k][1], 12)),
    TL(50, 292, rows.map((r) => r[0]), { fs: 34, bold: true, lh: 108 / 34 }),
    TL(340, 292, rows.map((r) => r[1]), { fs: 34, lh: 108 / 34 }),
    TL(600, 292, rows.map((r) => r[2]), { fs: 34, bold: true, lh: 108 / 34 }),
  ];
}
D['56-trois-compteurs'] = [
  B(20, 40, 360, 120, '10 requests', 'grey', 34), A(200, 160, 200, 220),
  B(20, 220, 360, 120, '5 cases', 'dark', 34), A(200, 340, 200, 400),
  B(20, 400, 360, 120, '6 attempts', 'orange', 34), A(380, 280, 460, 280, TEAL),
  B(460, 220, 320, 120, '3 values', 'teal', 34),
];
D['57-epreuve-finale'] = [
  B(20, 30, 360, 100, ['scenario A', '2 credits'], 'dark', 30), B(420, 30, 360, 100, ['scenario B', '1 credit'], 'dark', 30),
  B(20, 180, 360, 140, ['worker 2 takes', 'attempt 2'], 'grey', 30), B(420, 180, 360, 140, ['take fails', 'at t = 5'], 'orange', 30),
  B(20, 380, 360, 140, ['worker 2', 'publishes t = 6'], 'teal', 30), B(420, 380, 360, 140, ['nobody', 'publishes'], 'orange', 30),
  OK(200, 555, 24), KO(600, 555, 24), L(400, 20, 400, 580, LINE, 4),
];
D['58-avis-de-mise-en-service'] = [
  B(20, 30, 360, 100, 'proven', 'teal'), B(420, 30, 360, 100, 'to validate', 'orange'),
  TL(90, 330, ['duplicates', 'lease', 'budget'], { fs: 34, lh: 2.6 }),
  TL(460, 290, ['authentication', 'load test', 'real deployment', 'external effects'], { fs: 34, lh: 2.3 }),
  ...[0, 1, 2].map((i) => OK(55, 330 - 88 + i * 88 - 12, 18)),
  L(400, 20, 400, 580, LINE, 4),
];

for (const [nom, parts] of Object.entries(D)) {
  fs.writeFileSync(path.join(out, `${nom}.svg`), svg(parts.join('\n')));
}
console.log(Object.keys(D).length, 'schémas');
