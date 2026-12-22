// Générateur des schémas SVG de la leçon « Concevoir et intégrer des outils avec MCP ».
// Usage : node scripts/schemas/concevoir-des-outils-mcp.mjs contenu/superieur/data-sciences/concevoir-des-outils-mcp/schemas
// puis : node scripts/svg-en-webp.mjs contenu/superieur/data-sciences/concevoir-des-outils-mcp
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

// ---------- Chapitre 1
D['01-connecteur-sur-mesure'] = [
  B(30, 60, 240, 130, ['LangGraph', 'agent'], 'dark'), A(270, 125, 330, 125), B(330, 60, 210, 130, ['own log', 'reader'], 'orange'),
  B(30, 410, 240, 130, ['Agent SDK', 'agent'], 'dark'), A(270, 475, 330, 475), B(330, 410, 210, 130, ['own log', 'reader'], 'orange'),
  A(540, 125, 600, 260), A(540, 475, 600, 340), B(600, 230, 180, 140, ['payment', 'logs'], 'grey'),
];
D['02-probleme-n-m'] = [
  T(200, 45, 'without MCP', { bold: true }), T(600, 45, 'with MCP', { bold: true }),
  `<line x1="400" y1="20" x2="400" y2="580" stroke="#b9c9d0" stroke-width="3"/>`,
  ...[150, 330].flatMap((y) => [B(30, y, 90, 80, null, 'dark')]),
  ...[110, 240, 370].map((y) => B(280, y, 90, 80, null, 'grey')),
  ...[190, 370].flatMap((ya) => [150, 280, 410].map((yb) => `<line x1="120" y1="${ya}" x2="280" y2="${yb}" stroke="#9a5a12" stroke-width="4"/>`)),
  T(200, 530, '2 × 3 = 6', { fs: 40, bold: true, color: '#9a5a12' }),
  ...[150, 330].map((y) => B(430, y, 90, 80, null, 'dark')),
  B(560, 210, 90, 180, 'MCP', 'teal', 28),
  ...[110, 240, 370].map((y) => B(690, y, 90, 80, null, 'grey')),
  ...[190, 370].map((ya) => `<line x1="520" y1="${ya}" x2="560" y2="${ya < 300 ? 260 : 340}" stroke="#0f6e64" stroke-width="4"/>`),
  ...[150, 280, 410].map((yb) => `<line x1="650" y1="${yb < 200 ? 240 : yb > 300 ? 360 : 300}" x2="690" y2="${yb}" stroke="#0f6e64" stroke-width="4"/>`),
  T(600, 530, '2 + 3 = 5', { fs: 40, bold: true, color: '#0f6e64' }),
];
D['03-contrat-commun'] = [
  B(20, 90, 200, 110, ['log format', 'v1'], 'grey'), B(20, 330, 200, 110, ['log format', 'v2'], 'orange'),
  A(220, 145, 290, 250), A(220, 385, 290, 300), B(290, 200, 200, 150, ['MCP', 'server'], 'teal'),
  A(490, 275, 560, 275), B(560, 215, 220, 120, ['duration', 'in ms'], 'dark'),
  T(670, 420, ['LangGraph', 'Agent SDK'], { fs: 30 }), A(670, 335, 670, 380),
];
D['04-hote'] = [
  B(60, 60, 680, 480, null, 'white'), T(400, 110, 'host', { fs: 40, bold: true }),
  B(120, 170, 560, 120, 'model', 'teal'),
  B(120, 360, 250, 120, ['MCP', 'client'], 'dark'), B(430, 360, 250, 120, ['MCP', 'client'], 'dark'),
];
D['05-client-mcp'] = [
  B(30, 60, 330, 480, null, 'white'), T(195, 110, 'host', { fs: 40, bold: true }),
  B(70, 170, 250, 120, 'client 1', 'dark'), B(70, 360, 250, 120, 'client 2', 'dark'),
  A(320, 230, 480, 230), A(320, 420, 480, 420),
  B(480, 170, 290, 120, ['incident', 'server'], 'teal'), B(480, 360, 290, 120, ['tickets', 'server'], 'teal'),
];
D['06-serveur-mcp'] = [
  B(20, 20, 540, 560, null, 'teal'), T(290, 65, 'incident server', { fs: 36, bold: true, color: '#0f6e64' }),
  B(50, 95, 480, 70, 'chercher_logs', 'white', 28), B(50, 175, 480, 70, 'latence_p99', 'white', 28),
  B(50, 255, 480, 70, 'lister_deploiements', 'white', 28), B(50, 335, 480, 70, 'trace_requete', 'white', 28),
  B(50, 440, 230, 100, 'passerelle', 'grey', 28), B(300, 440, 230, 100, 'diagnostic', 'grey', 28),
  A(560, 300, 620, 300), B(620, 220, 160, 160, 'data', 'dark'),
];
D['07-partage-des-roles'] = [
  B(10, 150, 160, 110, 'model', 'teal'), B(220, 150, 160, 110, 'host', 'dark'), B(430, 150, 160, 110, 'client', 'dark'), B(630, 150, 160, 110, 'server', 'teal'),
  A(170, 205, 218, 205), A(380, 205, 428, 205), A(590, 205, 628, 205),
  T(90, 305, 'proposes', { fs: 28 }), T(300, 305, 'allows', { fs: 28 }), T(510, 305, 'sends', { fs: 28 }), T(710, 305, 'reads data', { fs: 28 }),
  A(710, 380, 90, 380, '#0f6e64'), T(400, 440, 'result back', { fs: 32, color: '#0f6e64', bold: true }),
];
D['08-fonction-locale'] = [
  B(20, 70, 220, 110, ['one', 'script'], 'dark'), A(240, 125, 300, 125), B(300, 70, 200, 110, 'function', 'grey'), A(500, 125, 560, 125), B(560, 70, 210, 110, 'logs', 'grey'),
  `<line x1="20" y1="290" x2="780" y2="290" stroke="#b9c9d0" stroke-width="3"/>`,
  B(20, 360, 220, 160, ['several', 'agents'], 'dark'), A(240, 440, 300, 440), B(300, 380, 200, 120, ['MCP', 'server'], 'teal'), A(500, 440, 560, 440), B(560, 385, 210, 110, 'logs', 'grey'),
];
D['09-unite-oubliee'] = [
  B(10, 220, 260, 160, ['elapsed_us=', '30004000'], 'grey', 30),
  A(270, 270, 320, 150), A(270, 330, 320, 450),
  B(320, 80, 170, 130, ['reader', 'A'], 'dark'), B(320, 390, 170, 130, ['reader', 'B'], 'dark'),
  T(510, 145, '30 004 ms', { fs: 32, anchor: 'start', bold: true, color: '#0f6e64' }), OK(760, 145),
  T(510, 455, '30 004 000 ms', { fs: 28, anchor: 'start', bold: true, color: '#9a5a12' }), KO(760, 455),
];

// ---------- Chapitre 2
D['10-outil'] = [
  B(20, 220, 210, 160, ['request', 'R-1042'], 'grey'), A(230, 300, 280, 300),
  B(280, 200, 250, 200, 'trace_requete', 'teal', 28), A(530, 300, 580, 300),
  B(580, 200, 200, 200, ['statut 504', '30 004 ms'], 'dark', 28),
];
D['11-ressource'] = [
  B(20, 100, 760, 110, 'incident://doc/passerelle', 'grey', 34), A(400, 210, 400, 270),
  B(250, 270, 300, 100, 'server', 'teal'), A(400, 370, 400, 430),
  B(170, 430, 460, 130, ['gateway timeout', '30 s'], 'dark'),
];
D['12-prompt'] = [
  B(10, 220, 150, 160, 'user', 'dark'), A(160, 300, 250, 300), T(205, 260, 'picks', { fs: 28 }),
  B(250, 220, 230, 160, 'diagnostic', 'teal'), A(480, 300, 540, 140), A(480, 300, 540, 300), A(480, 300, 540, 460),
  B(540, 90, 240, 100, 'facts', 'grey'), B(540, 250, 240, 100, 'hypotheses', 'grey'), B(540, 410, 240, 100, 'checks', 'grey'),
];
D['13-qui-controle'] = [
  B(40, 50, 300, 130, 'tool', 'teal'), A(340, 115, 440, 115), B(440, 50, 320, 130, 'model', 'dark'),
  B(40, 235, 300, 130, 'resource', 'teal'), A(340, 300, 440, 300), B(440, 235, 320, 130, 'application', 'dark'),
  B(40, 420, 300, 130, 'prompt', 'teal'), A(340, 485, 440, 485), B(440, 420, 320, 130, 'user', 'dark'),
];
D['14-capacites-de-l-hote'] = [
  B(20, 60, 260, 480, null, 'teal'), T(150, 110, 'server', { fs: 36, bold: true, color: '#0f6e64' }),
  B(50, 170, 200, 90, 'tools', 'white'), B(50, 290, 200, 90, 'resources', 'white'), B(50, 410, 200, 90, 'prompts', 'white'),
  A(280, 200, 420, 150), A(280, 300, 420, 450),
  B(420, 70, 360, 160, ['host A', 'all three'], 'dark'), B(420, 370, 360, 160, ['host B', 'tools only'], 'orange'),
];
D['15-ressource-hors-contexte'] = [
  B(20, 80, 330, 440, null, 'teal'), T(185, 130, 'server', { fs: 36, bold: true, color: '#0f6e64' }),
  B(50, 220, 270, 180, ['gateway doc', '30 s'], 'white'),
  `<line x1="350" y1="300" x2="450" y2="300" stroke="#9a5a12" stroke-width="5" stroke-dasharray="14 12"/>`, KO(400, 360),
  B(450, 80, 330, 440, null, 'white'), T(615, 130, 'model context', { fs: 32, bold: true }),
  B(480, 210, 270, 100, '30 004 ms', 'grey'), B(480, 350, 270, 110, ['no', 'threshold'], 'orange'),
];

// ---------- Chapitre 3
D['16-message-json-rpc'] = [
  B(20, 220, 170, 160, 'client', 'dark'), B(610, 220, 170, 160, 'server', 'teal'),
  B(230, 90, 340, 130, ['request · id 7', 'tools/call'], 'grey', 30), A(400, 220, 600, 270),
  B(230, 380, 340, 130, ['response · id 7', 'result'], 'teal', 30), A(610, 340, 410, 380, '#0f6e64'),
  A(190, 230, 230, 160), A(230, 445, 190, 370, '#0f6e64'),
];
D['17-identifiant-de-message'] = [
  B(30, 60, 340, 120, ['id 7', 'R-1042'], 'grey'), B(430, 60, 340, 120, ['id 12', 'R-1042'], 'grey'),
  A(200, 180, 300, 290), A(600, 180, 500, 290),
  B(80, 290, 640, 150, ['id = which message', 'R-1042 = which request'], 'dark', 32),
  T(400, 520, 'two calls, two ids, one request', { fs: 30 }),
];
D['18-version-du-protocole'] = [
  B(20, 30, 170, 540, 'client', 'dark'), B(610, 30, 170, 540, 'server', 'teal'),
  A(190, 120, 605, 120), T(400, 95, 'discover', { fs: 30 }),
  A(610, 250, 195, 250, '#0f6e64'), T(400, 205, ['versions', 'capabilities'], { fs: 28 }),
  A(190, 430, 605, 430), T(400, 380, ['each call', 'version 2026-07-28'], { fs: 28 }),
];
D['19-decouverte-des-outils'] = [
  B(20, 240, 180, 120, 'tools/list', 'dark', 28), A(200, 300, 250, 300),
  B(250, 80, 290, 440, null, 'grey'),
  B(270, 110, 250, 100, 'name', 'white'), B(270, 250, 250, 100, 'description', 'white'), B(270, 390, 250, 100, ['input', 'schema'], 'white'),
  A(540, 300, 590, 300), B(590, 220, 190, 160, ['host', 'checks call'], 'teal'),
];
D['20-poignee-de-main'] = [
  T(400, 45, '2025-11-25', { fs: 34, bold: true }),
  B(20, 80, 230, 100, 'initialize', 'orange'), A(250, 130, 300, 130), B(300, 80, 220, 100, 'call', 'dark'), A(520, 130, 570, 130), B(570, 80, 210, 100, 'call', 'dark'),
  `<line x1="20" y1="260" x2="780" y2="260" stroke="#b9c9d0" stroke-width="3"/>`,
  T(400, 320, '2026-07-28', { fs: 34, bold: true }),
  B(20, 370, 360, 160, ['call', 'version in _meta'], 'teal'), B(420, 370, 360, 160, ['call', 'version in _meta'], 'teal'),
];
D['21-transport-stdio'] = [
  B(20, 200, 190, 200, 'client', 'dark'), B(450, 200, 330, 200, ['server', 'process'], 'teal'),
  A(210, 250, 445, 250), T(330, 225, 'stdin', { fs: 30 }),
  A(450, 350, 215, 350, '#0f6e64'), T(330, 395, 'stdout', { fs: 30 }),
  A(615, 400, 615, 480, '#9a5a12'), B(500, 480, 230, 90, ['logs →', 'stderr'], 'orange', 28),
];
D['22-streamable-http'] = [
  B(20, 90, 200, 140, 'host A', 'dark'), B(20, 370, 200, 140, 'host B', 'dark'),
  A(220, 160, 300, 260), A(220, 440, 300, 340),
  B(300, 210, 200, 180, ['HTTPS', 'token check'], 'orange'), A(500, 300, 560, 300),
  B(560, 190, 220, 220, ['shared', 'MCP', 'server'], 'teal'),
];
D['23-trois-familles-d-erreurs'] = [
  B(20, 40, 330, 150, ['tool error', 'isError'], 'orange'), A(350, 115, 420, 115), B(420, 40, 360, 150, ['fix the', 'argument'], 'grey'),
  B(20, 225, 330, 150, ['protocol error', 'unknown method'], 'orange'), A(350, 300, 420, 300), B(420, 225, 360, 150, ['check client', 'version'], 'grey'),
  B(20, 410, 330, 150, ['transport error', 'no answer'], 'orange'), A(350, 485, 420, 485), B(420, 410, 360, 150, ['retry', 'reads only'], 'grey'),
];
D['24-sortie-standard-polluee'] = [
  B(20, 40, 420, 520, null, 'white'), T(230, 90, 'stdout', { fs: 36, bold: true }),
  B(60, 140, 340, 90, 'loading logs...', 'orange'), B(60, 260, 340, 90, '{json}', 'teal'), B(60, 380, 340, 90, '{json}', 'teal'),
  KO(430, 185, 26),
  A(470, 305, 540, 305, '#0f6e64'), B(540, 220, 240, 170, ['fix', 'print to', 'stderr'], 'dark'),
];

// ---------- Chapitre 4
D['25-entree-fermee'] = [
  B(20, 60, 260, 110, 'R-1042', 'grey'), OK(320, 115), A(350, 115, 480, 260),
  B(20, 250, 260, 110, '../secrets', 'orange'), KO(320, 305),
  B(20, 440, 260, 110, 'R-9999', 'grey'), A(350, 495, 480, 360),
  B(480, 220, 300, 180, 'server', 'teal'),
  T(630, 470, 'unknown', { fs: 32, color: '#9a5a12', bold: true }),
];
D['26-sortie-structuree'] = [
  B(20, 230, 230, 140, 'trace_requete', 'teal', 28), A(250, 300, 290, 300),
  B(290, 40, 490, 520, null, 'grey'),
  T(320, 110, 'requete · R-1042', { anchor: 'start', fs: 32 }),
  T(320, 230, 'statut · 504', { anchor: 'start', fs: 32 }),
  T(320, 350, 'duree_ms · 30004', { anchor: 'start', fs: 32 }),
  T(320, 470, 'attente_pool_ms · 29960', { anchor: 'start', fs: 32 }),
];
D['27-unite-dans-le-nom'] = [
  B(20, 70, 330, 140, ['duree', '30004'], 'grey'), A(350, 140, 430, 140), B(430, 70, 350, 140, ['seconds?', 'ms?'], 'orange'),
  B(20, 370, 330, 140, ['duree_ms', '30004'], 'teal'), A(350, 440, 430, 440), B(430, 370, 270, 140, 'ms', 'dark', 40), OK(740, 440),
];
D['28-acces-delimite'] = [
  B(10, 220, 150, 160, 'agent', 'dark'), A(160, 300, 270, 300), T(215, 255, 'R-1042', { fs: 28 }),
  B(270, 200, 190, 200, 'server', 'teal'), A(460, 260, 540, 150), A(460, 340, 540, 450, '#b9c9d0'),
  B(540, 90, 240, 120, 'gateway.log', 'grey', 28), B(540, 390, 240, 120, ['later', 'database'], 'white'),
];
D['29-reunir-les-lignes'] = [
  B(20, 30, 760, 110, ['gateway · R-1042 · 504 · 30004 ms'], 'grey', 30),
  B(20, 160, 760, 110, ['payment · R-1042 · pool wait 29960 ms'], 'grey', 30),
  A(400, 280, 400, 330), B(200, 330, 400, 90, 'group by request', 'teal'),
  A(400, 420, 400, 470), B(200, 470, 400, 100, 'one result', 'dark'),
];
D['30-mesure-ambigue'] = [
  B(20, 90, 380, 120, ['R-1042', '30004 ms'], 'grey'), B(20, 390, 380, 120, ['R-1042', '30011 ms'], 'grey'),
  A(400, 150, 480, 260), A(400, 450, 480, 340),
  B(480, 220, 300, 160, 'ambiguous', 'orange'), KO(630, 450, 30),
];
D['31-valeur-inconnue'] = [
  B(20, 230, 300, 140, ['attente_pool_ms', 'missing'], 'grey', 28), A(320, 270, 420, 150), A(320, 330, 420, 450),
  B(420, 90, 260, 120, 'null', 'teal'), OK(730, 150),
  B(420, 390, 260, 120, '0', 'orange'), KO(730, 450),
];
D['32-changement-de-format'] = [
  T(20, 60, 'before', { anchor: 'start', bold: true }), B(20, 85, 380, 100, 'duration_ms=30004', 'grey', 28),
  T(20, 260, 'after', { anchor: 'start', bold: true }), B(20, 285, 380, 100, 'elapsed_us=30004000', 'orange', 28),
  A(400, 135, 470, 230), A(400, 335, 470, 270),
  B(470, 180, 310, 140, ['server', 'converts'], 'teal'), A(625, 320, 625, 400),
  B(470, 400, 310, 120, ['duree_ms', '30004'], 'dark'),
];

// ---------- Chapitre 5
D['33-client-de-reference'] = [
  B(20, 200, 260, 200, ['reference', 'client', 'no model'], 'dark'), A(280, 300, 330, 300),
  B(330, 240, 140, 120, 'stdio', 'grey'), A(470, 300, 520, 300),
  B(520, 200, 260, 200, ['incident', 'server'], 'teal'),
  T(400, 500, 'expected values', { fs: 32, bold: true, color: '#0f6e64' }), OK(650, 500),
];
D['34-test-positif'] = [
  B(20, 230, 200, 140, 'R-1042', 'dark'), A(220, 300, 290, 300),
  B(290, 50, 490, 500, null, 'grey'),
  T(320, 140, 'statut 504', { anchor: 'start', fs: 32 }), OK(730, 140),
  T(320, 300, 'duree_ms 30004', { anchor: 'start', fs: 32 }), OK(730, 300),
  T(320, 460, 'attente_pool_ms 29960', { anchor: 'start', fs: 30 }), OK(730, 460),
];
D['35-test-negatif'] = [
  B(20, 230, 200, 140, 'R-9999', 'dark'), A(220, 280, 300, 160), A(220, 320, 300, 440),
  B(300, 80, 400, 160, ['isError', 'unknown request'], 'orange'), OK(740, 160),
  B(300, 360, 400, 160, ['empty', 'result'], 'grey'), KO(740, 440),
];
D['36-ce-qu-il-faut-observer'] = [
  B(20, 20, 760, 560, null, 'white'),
  T(60, 75, 'version · 2026-07-28', { anchor: 'start' }),
  T(60, 145, 'tools · 4', { anchor: 'start' }),
  T(60, 215, 'gateway · 30 s', { anchor: 'start' }),
  T(60, 285, 'R-1042 · 504', { anchor: 'start' }),
  T(60, 355, 'R-1043 · 200', { anchor: 'start' }),
  T(60, 425, 'R-1044 · 504', { anchor: 'start' }),
  T(60, 505, 'R-9999 · error', { anchor: 'start', bold: true, color: '#9a5a12' }), OK(700, 500),
];
D['37-localiser-la-panne'] = [
  B(20, 50, 360, 160, ['reference', 'client fails'], 'orange'), A(200, 210, 200, 290),
  B(20, 290, 360, 260, ['check server', 'version', 'schema'], 'grey'),
  B(420, 50, 360, 160, ['reference passes', 'agent fails'], 'teal', 28), A(600, 210, 600, 290),
  B(420, 290, 360, 260, ['check host', 'tools', 'permissions', 'arguments'], 'grey'),
];

// ---------- Chapitre 6
D['38-adaptateur-langgraph'] = [
  B(10, 220, 170, 160, ['incident', 'server'], 'teal'), A(180, 300, 212, 300),
  B(212, 220, 170, 160, ['MCP', 'adapter'], 'orange'), A(382, 300, 414, 300),
  B(414, 220, 180, 160, ['LangChain', 'tools'], 'grey', 28), A(594, 300, 626, 300),
  B(626, 220, 164, 160, ['LangGraph', 'agent'], 'dark', 28),
];
D['39-noeud-outils'] = [
  B(40, 60, 260, 130, 'model', 'teal'), A(300, 125, 480, 125), T(390, 95, 'tool call?', { fs: 28 }),
  B(480, 60, 280, 130, ['tools', 'node'], 'dark'), A(620, 190, 620, 300), A(620, 300, 170, 300), A(170, 300, 170, 195),
  `<path d="M40 125 C -10 125, -10 470, 120 470" stroke="#0f6e64" stroke-width="5" fill="none"/>`, A(110, 470, 140, 470, '#0f6e64'),
  B(140, 410, 260, 120, 'report', 'grey'), T(50, 390, 'no call', { fs: 30, anchor: 'start', color: '#0f6e64', bold: true }),
];
D['40-nom-complet-de-l-outil'] = [
  B(10, 90, 180, 120, 'mcp', 'grey'), B(240, 90, 220, 120, 'incident', 'teal'), B(510, 90, 280, 120, 'trace_requete', 'dark', 30),
  T(215, 150, '+', { fs: 40, bold: true }), T(485, 150, '+', { fs: 40, bold: true }),
  A(400, 220, 400, 330),
  B(10, 340, 780, 140, 'mcp__incident__trace_requete', 'teal', 36),
];
D['41-outils-preautorises'] = [
  B(20, 30, 470, 540, null, 'teal'), T(255, 80, 'allowed', { fs: 36, bold: true, color: '#0f6e64' }),
  B(50, 120, 410, 90, 'chercher_logs', 'white', 30), B(50, 230, 410, 90, 'latence_p99', 'white', 30),
  B(50, 340, 410, 90, 'lister_deploiements', 'white', 30), B(50, 450, 410, 90, 'trace_requete', 'white', 30),
  B(530, 200, 250, 200, ['other', 'tools', 'denied'], 'orange'),
];
D['42-fin-controlee'] = [
  B(20, 60, 360, 200, ['result message', 'success?', 'turn limit?'], 'dark'), OK(410, 160),
  A(200, 260, 200, 340),
  B(20, 340, 760, 160, ['report values', '= tool values?'], 'teal', 34), OK(740, 420),
];

// ---------- Chapitre 7
D['43-jeton-destine-au-serveur'] = [
  B(20, 60, 300, 160, ['token', 'audience =', 'incident server'], 'grey', 28), OK(350, 140), A(380, 140, 440, 140),
  B(440, 60, 340, 160, 'server', 'teal'), A(610, 220, 610, 290),
  B(440, 290, 340, 100, ['own', 'credentials'], 'dark', 28), A(610, 390, 610, 450),
  B(440, 450, 340, 110, 'log store', 'grey'),
  B(20, 330, 300, 130, ['same token', 'forwarded'], 'orange', 28), KO(350, 395),
];
D['44-droit-par-dossier'] = [
  B(20, 200, 260, 200, ['caller', 'incidents:read'], 'dark', 28),
  A(280, 260, 380, 150), A(280, 340, 380, 450),
  B(380, 80, 300, 140, ['504', 'incident'], 'teal'), OK(730, 150),
  B(380, 380, 300, 140, ['payroll', 'incident'], 'orange'), KO(730, 450),
];
D['45-journal-sans-secret'] = [
  B(20, 40, 760, 300, null, 'grey'), T(400, 90, 'server log line', { fs: 34, bold: true }),
  T(60, 170, 'caller · tool', { anchor: 'start', fs: 36 }), T(60, 260, 'decision · 12 ms', { anchor: 'start', fs: 36 }), OK(700, 210, 30),
  B(20, 400, 310, 140, 'token', 'orange'), KO(370, 470), B(420, 400, 310, 140, ['customer', 'data'], 'orange'), KO(765, 470),
];
{
  // barres proportionnelles : 30 000 ms = 600 px
  const x0 = 170, k = 600 / 30000;
  const bar = (y, v, c) => `<rect x="${x0}" y="${y}" width="${Math.max(v * k, 8).toFixed(1)}" height="80" rx="8" fill="${c}"/>`;
  D['46-trois-traces-comparees'] = [
    T(20, 130, 'R-1042', { anchor: 'start', fs: 32, bold: true }), bar(90, 30004, '#17475f'),
    T(20, 280, 'R-1043', { anchor: 'start', fs: 32, bold: true }), bar(240, 180, '#0f6e64'),
    T(20, 430, 'R-1044', { anchor: 'start', fs: 32, bold: true }), bar(390, 30001, '#17475f'),
    T(x0 + 20, 130, '504 · 30 004 ms', { anchor: 'start', fs: 30, color: '#ffffff', bold: true }),
    T(x0 + 30, 280, '200 · 180 ms', { anchor: 'start', fs: 30, color: '#0f6e64', bold: true }),
    T(x0 + 20, 430, '504 · 30 001 ms', { anchor: 'start', fs: 30, color: '#ffffff', bold: true }),
    `<line x1="${x0 + 600}" y1="60" x2="${x0 + 600}" y2="500" stroke="#9a5a12" stroke-width="5" stroke-dasharray="14 10"/>`,
    T(560, 555, '30 s gateway timeout', { fs: 30, color: '#9a5a12', bold: true }),
  ];
}
D['47-conclusion-prudente'] = [
  B(10, 40, 250, 520, null, 'teal'), B(275, 40, 250, 520, null, 'grey'), B(540, 40, 250, 520, null, 'orange'),
  T(135, 100, 'facts', { fs: 34, bold: true, color: '#0f6e64' }), T(400, 100, 'hypothesis', { fs: 32, bold: true }), T(665, 100, 'missing', { fs: 34, bold: true, color: '#9a5a12' }),
  T(135, 300, ['2 × 504', 'at 30 s'], { fs: 30 }), T(400, 300, ['pool too', 'small since', 'v2.14'], { fs: 30 }), T(665, 300, ['pool usage', 'before', 'and after'], { fs: 30 }),
];
D['48-grille-commune'] = [
  B(20, 40, 760, 100, 'same server · same question', 'dark', 32),
  A(250, 140, 200, 200), A(550, 140, 600, 200),
  B(20, 200, 360, 110, 'LangGraph run', 'teal'), B(420, 200, 360, 110, 'Agent SDK run', 'teal'),
  A(200, 310, 330, 370), A(600, 310, 470, 370),
  B(20, 370, 760, 200, ['grid · 3 triplets · threshold', 'hypothesis · missing check'], 'grey', 32),
];
D['49-test-sans-la-note'] = [
  B(20, 220, 220, 160, ['no', 'gateway doc'], 'orange'), A(240, 270, 320, 150), A(240, 330, 320, 450),
  B(320, 80, 380, 140, '"threshold unknown"', 'teal', 30), OK(745, 150),
  B(320, 380, 380, 140, '"timeout is 30 s"', 'grey', 30), KO(745, 450),
];
D['50-donnee-inventee'] = [
  B(20, 30, 760, 70, null, 'white'), T(400, 65, 'report', { fs: 34, bold: true }),
  B(20, 130, 420, 160, ['R-1042', '30 004 ms'], 'teal'), A(440, 210, 510, 210, '#0f6e64'), B(510, 150, 200, 120, 'tool', 'grey'), OK(745, 210),
  B(20, 360, 420, 160, ['R-1045', '504'], 'orange'), A(440, 440, 510, 440, '#9a5a12'), B(510, 380, 200, 120, ['no tool', 'call'], 'orange', 28), KO(745, 440),
];

// ---------- Schémas ajoutés à la relecture du 2026-12-22
D['51-chemin-requete'] = [
  B(20, 60, 180, 130, 'client', 'grey'), A(200, 125, 255, 125),
  B(255, 60, 250, 130, ['gateway', 'cuts at 30 s'], 'dark'), A(505, 125, 560, 125),
  B(560, 60, 220, 130, ['orders', 'API'], 'teal'), A(670, 190, 670, 320),
  B(560, 320, 220, 130, ['payment', 'service'], 'teal'), A(560, 385, 505, 385),
  B(255, 320, 250, 130, ['pool · 10', 'was 40'], 'orange'), A(255, 385, 200, 385),
  B(20, 320, 180, 130, 'database', 'grey'),
  T(400, 535, 'no answer in 30 s → 504', { fs: 34, bold: true, color: '#9a5a12' }),
];
{
  const L = (y, x1, x2, s, c = '#17475f') => [A(x1, y, x2, y, c), T(400, y - 22, s, { fs: 28, bold: true, color: c })];
  D['52-echange-complet'] = [
    B(20, 20, 180, 70, 'client', 'dark'), B(600, 20, 180, 70, 'server', 'dark'),
    `<line x1="110" y1="90" x2="110" y2="580" stroke="#b9c9d0" stroke-width="4" stroke-dasharray="10 8"/>`,
    `<line x1="690" y1="90" x2="690" y2="580" stroke="#b9c9d0" stroke-width="4" stroke-dasharray="10 8"/>`,
    ...L(160, 110, 690, 'id 5 · server/discover'), ...L(240, 690, 110, 'id 5 · versions', '#0f6e64'),
    ...L(330, 110, 690, 'id 6 · tools/list'), ...L(410, 690, 110, 'id 6 · 4 tools', '#0f6e64'),
    ...L(500, 110, 690, 'id 7 · tools/call R-1042'), ...L(570, 690, 110, 'id 7 · 504 · 30 004 ms', '#0f6e64'),
  ];
}
{
  const x0 = 40, k = 720 / 30004;
  const wait = 29960 * k, xt = x0 + 30000 * k;
  D['53-duree-decomposee'] = [
    T(400, 50, 'R-1042 · 504 · 30 004 ms', { fs: 36, bold: true }),
    `<rect x="${x0}" y="200" width="${wait.toFixed(1)}" height="130" rx="8" fill="#17475f"/>`,
    `<rect x="${(x0 + wait).toFixed(1)}" y="200" width="${(44 * k + 10).toFixed(1)}" height="130" fill="#9a5a12"/>`,
    T(380, 265, 'pool wait · 29 960 ms', { fs: 34, bold: true, color: '#ffffff' }),
    A(640, 440, 750, 340, '#9a5a12'), T(500, 470, 'rest · 44 ms', { fs: 32, bold: true, color: '#9a5a12' }),
    `<line x1="${xt.toFixed(1)}" y1="140" x2="${xt.toFixed(1)}" y2="390" stroke="#9a5a12" stroke-width="4" stroke-dasharray="12 8"/>`,
    T(745, 115, '30 s timeout', { fs: 30, color: '#9a5a12', bold: true, anchor: 'end' }),
    T(400, 555, 'almost all the time spent waiting', { fs: 30, bold: true, color: '#17475f' }),
  ];
}
D['54-contrat-trace-requete'] = [
  B(20, 40, 320, 130, ['input', 'R- + 4 digits'], 'grey'), A(340, 105, 420, 105),
  B(420, 40, 360, 130, 'trace_requete', 'dark', 32),
  A(520, 170, 220, 240, '#0f6e64'), A(680, 170, 600, 240, '#9a5a12'),
  B(20, 240, 370, 340, ['output', 'requete', 'statut', 'duree_ms', 'attente_pool_ms'], 'teal', 30),
  B(410, 240, 370, 340, ['refuses or flags', 'unknown request', 'malformed ref', 'ambiguous duration', 'fraction of ms'], 'orange', 28),
];
D['55-deux-serveurs'] = [
  B(20, 50, 260, 150, ['incident', 'chercher_logs'], 'dark'), A(280, 125, 340, 125),
  B(340, 50, 440, 150, ['mcp__incident__', 'chercher_logs'], 'teal'),
  B(20, 280, 260, 150, ['tickets', 'chercher_logs'], 'dark'), A(280, 355, 340, 355),
  B(340, 280, 440, 150, ['mcp__tickets__', 'chercher_logs'], 'teal'),
  T(400, 530, 'same tool name, two full names', { fs: 32, bold: true, color: '#0f6e64' }),
];
D['56-allowed-tools'] = [
  B(20, 20, 760, 90, 'allowed_tools · 4 incident tools', 'dark', 32),
  B(20, 150, 440, 120, ['listed tool', 'dontAsk'], 'teal'), A(460, 210, 530, 210, '#0f6e64'), T(640, 210, 'runs', { fs: 34, bold: true, color: '#0f6e64' }),
  B(20, 300, 440, 120, ['other tool', 'default mode'], 'grey'), A(460, 360, 530, 360), T(650, 360, ['canUseTool', 'decides'], { fs: 32, bold: true }),
  B(20, 450, 440, 120, ['other tool', 'dontAsk'], 'orange'), A(460, 510, 530, 510, '#9a5a12'), T(640, 510, 'denied', { fs: 34, bold: true, color: '#9a5a12' }),
];

for (const [nom, parts] of Object.entries(D)) {
  fs.writeFileSync(path.join(out, `${nom}.svg`), svg(parts.join('\n')));
}
console.log(Object.keys(D).length, 'schémas');
