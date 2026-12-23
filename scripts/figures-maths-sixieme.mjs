// Figures exactes des leçons de maths de sixième : les parts, les graduations et les positions viennent du calcul.
//   node scripts/figures-maths-sixieme.mjs
// écrit <leçon>/schemas/NN-mot.svg ; convertir ensuite avec node scripts/svg-en-webp.mjs <leçon>.
import fs from 'node:fs';
import path from 'node:path';

const encre = '#142d47', gris = '#66758a', pale = '#c3ccd8';
const BLEU = '#1952ad', VERT = '#006b61', ROUGE = '#ad3a14', VIOLET = '#6b2f91';
const ciel = '#e4efff', menthe = '#d7f6ec', peche = '#ffe8d9', mauve = '#eadcf5', blanc = '#ffffff';
const r = (n) => Math.round(n * 100) / 100;

const texte = (x, y, t, { c = encre, taille = 40, ancre = 'middle' } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${taille}" fill="${c}" text-anchor="${ancre}" font-weight="700">${t}</text>`;
/** Plusieurs mots de même style dans un seul élément <text>. */
const textes = (l, { c = encre, taille = 40, ancre = 'middle' } = {}) =>
  `<text font-size="${taille}" fill="${c}" text-anchor="${ancre}" font-weight="700">${l.map(([x, y, t]) => `<tspan x="${r(x)}" y="${r(y)}">${t}</tspan>`).join('')}</text>`;
const ligne = (x1, y1, x2, y2, c = encre, ep = 6, tirets = '') =>
  `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
const cadre = (x, y, l, h, fond, bord = 'none', rx = 0, ep = 4) =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="${rx}" fill="${fond}" stroke="${bord}" stroke-width="${ep}"/>`;
const point = (x, y, c = ROUGE, t = 13) => `<circle cx="${r(x)}" cy="${r(y)}" r="${t}" fill="${c}"/>`;
const fleche = (x1, y1, x2, y2, c = encre) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return ligne(x1, y1, x2 - 16 * Math.cos(a), y2 - 16 * Math.sin(a), c, 7) +
    `<path transform="translate(${r(x2)} ${r(y2)}) rotate(${r((a * 180) / Math.PI)})" d="M0 0L-26 -14V14Z" fill="${c}"/>`;
};
/** Flèche courbe de x1 à x2 ; h négatif : au-dessus. */
const saut = (x1, x2, y, h, t, c = ROUGE, taille = 44) => {
  const s = x2 > x1 ? 1 : -1, a = 10 * s;
  return `<path d="M${r(x1 + a)} ${y}Q${r((x1 + x2) / 2)} ${y + 2 * h} ${r(x2 - a)} ${y}" fill="none" stroke="${c}" stroke-width="6"/>` +
    `<path transform="translate(${r(x2 - a)} ${y}) rotate(${r((Math.atan2(-2 * h, (x2 - x1) / 2 - a) * 180) / Math.PI)})" d="M6 0L-20 -12V12Z" fill="${c}"/>` +
    (t ? texte((x1 + x2) / 2, y + h + (h < 0 ? -14 : 46), t, { c, taille }) : '');
};

/** Largeur approchée en Arial gras, en parts de la taille de police. */
const larg = (t) => [...t].reduce((n, c) => n + (' ,.:;iljI’'.includes(c) ? 0.29 : 'mM%'.includes(c) ? 0.89 : '+=×÷≈≠−'.includes(c) ? 0.6 : 0.575), 0);
/**
 * Ligne de calcul centrée en x. Un élément est un texte, ou [numérateur, dénominateur] pour une fraction dessinée.
 * `y` est la hauteur de la barre de fraction.
 */
const calcul = (x, y, elements, { c = encre, taille = 54 } = {}) => {
  const mots = [], barres = [], esp = 0.26 * taille;
  const l = (e) => (Array.isArray(e) ? Math.max(larg(String(e[0])), larg(String(e[1]))) * taille + 12 : larg(e) * taille);
  let p = x - (elements.reduce((n, e) => n + l(e), 0) + esp * (elements.length - 1)) / 2;
  for (const e of elements) {
    const w = l(e), m = p + w / 2;
    if (Array.isArray(e)) {
      mots.push([m, y - 0.2 * taille, e[0]], [m, y + 0.92 * taille, e[1]]);
      barres.push(ligne(p + 2, y, p + w - 2, y, c, 5));
    } else mots.push([m, y + 0.36 * taille, e.replace('<', '&lt;')]);
    p += w + esp;
  }
  return textes(mots, { c, taille }) + barres.join('');
};
/** Bande de n parts égales ; `parts` = liste de [nombre de parts, couleur, fond]. */
const bande = (x, y, l, h, n, parts = []) => {
  let k = 0, s = cadre(x, y, l, h, blanc);
  for (const [m, , fond] of parts) { s += cadre(x + (l * k) / n, y, (l * m) / n, h, fond); k += m; }
  for (let i = 1; i < n; i++) s += ligne(x + (l * i) / n, y, x + (l * i) / n, y + h, encre, 3);
  return s + cadre(x, y, l, h, 'none', encre, 0, 5);
};
const B = (n) => [n, BLEU, '#9fc3f7'], V = (n) => [n, VERT, '#8fe0c8'], P = (n) => [n, ROUGE, '#ffc39f'];
/** Droite graduée de `de` à `a` en n pas. `marques` : [valeur, texte] écrit dessous. */
const droite = (y, de, a, n, marques, { x1 = 70, x2 = 730, grand = 1, suite = true, taille = 40 } = {}) => {
  const x = (v) => x1 + ((v - de) * (x2 - x1)) / (a - de);
  let s = ligne(x1, y, x2 + (suite ? 34 : 0), y, encre, 6);
  for (let i = 0; i <= n; i++) { const g = i % grand === 0 ? 22 : 13; const p = x1 + ((x2 - x1) * i) / n; s += ligne(p, y - g, p, y + g, encre, g > 13 ? 5 : 3); }
  return { x, s: s + textes(marques.map(([v, t]) => [x(v), y + 66, t]), { taille }) };
};
/** Tableau de numération : en-têtes, lignes de chiffres (« » pour une case vide), virgule après la colonne `v`. */
const numeration = (y, tetes, lignes, { v = -1, x = 30, l = 740, h = 100, fort = -1, th = 30 } = {}) => {
  const w = l / tetes.length, cx = (i) => x + w * (i + 0.5);
  let s = cadre(x, y, l, 70, ciel) + (fort >= 0 ? cadre(x + w * fort, y, w, 70 + h * lignes.length, '#ffd9c2') : '');
  s += textes(tetes.map((t, i) => [cx(i), y + 46, t]), { c: BLEU, taille: th });
  lignes.forEach((d, j) => {
    s += textes(d.map((t, i) => [cx(i), y + 70 + h * (j + 0.5) + 20, t]).filter((q) => q[2] !== ''), { taille: 58 });
    s += ligne(x, y + 70 + h * j, x + l, y + 70 + h * j, encre, 4);
  });
  const H = 70 + h * lignes.length;
  for (let i = 1; i < tetes.length; i++) s += ligne(x + w * i, y, x + w * i, y + 70, encre, 3) + ligne(x + w * i, y + 70, x + w * i, y + H, pale, 3);
  if (v >= 0) s += textes(lignes.map((_, j) => [x + w * (v + 1), y + 70 + h * (j + 0.5) + 22, ',']), { c: ROUGE, taille: 80 });
  return { cx, bas: y + H, s: s + cadre(x, y, l, H, 'none', encre, 0, 5) };
};
/** Rangées de couleur : texte à gauche, réponse à droite. */
const rangees = (l, { taille = 42 } = {}) => l.map(([a, b, c, fond], i) => {
  const H = 500 / l.length, y = 55 + i * H, h = H - 20;
  return cadre(40, y, 720, h, fond, 'none', 16) + texte(68, y + h / 2 + 15, a, { ancre: 'start', taille }) + texte(732, y + h / 2 + 15, b, { ancre: 'end', taille, c });
}).join('');
/** Opération posée : chaque caractère dans sa case. Les chaînes ont la même longueur. */
const posee = (x, y, lignes, { cas = 62, pas = 92, taille = 70 } = {}) => lignes.map(([t, c], j) =>
  textes([...t].map((q, i) => [x + cas * i, y + pas * j, q]).filter((q) => q[2] !== ' '), { taille, c })).join('');
/** Jetons en rangées : couleur selon le rang. */
const jetons = (x, y, n, col, { pas = 74, t = 28, fond = () => '#ffd27a' } = {}) =>
  Array.from({ length: n }, (_, i) => `<circle cx="${r(x + pas * (i % col))}" cy="${r(y + pas * Math.floor(i / col))}" r="${t}" fill="${fond(i)}" stroke="${encre}" stroke-width="4"/>`).join('');
const grille = (x, y, cote, n, fond = '#9fc3f7') => {
  const k = cote / 10; let s = '';
  for (let i = 0; i < n; i++) s += cadre(x + k * Math.floor(i / 10), y + k * (i % 10), k, k, fond);
  for (let i = 1; i < 10; i++) s += ligne(x + k * i, y, x + k * i, y + cote, gris, 2) + ligne(x, y + k * i, x + cote, y + k * i, gris, 2);
  return s + cadre(x, y, cote, cote, 'none', encre, 0, 5);
};
const accolade = (x1, x2, y, t, c = encre, taille = 38) => ligne(x1 + 3, y, x2 - 3, y, c, 5) + ligne(x1 + 3, y - 12, x1 + 3, y + 12, c, 5) + ligne(x2 - 3, y - 12, x2 - 3, y + 12, c, 5) + texte((x1 + x2) / 2, y - 22, t, { c, taille });
const vrai = (x, y) => `<path d="M${x} ${y}l16 18 32 -40" fill="none" stroke="${VERT}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
const faux = (x, y) => ligne(x, y - 20, x + 40, y + 20, ROUGE, 10) + ligne(x + 40, y - 20, x, y + 20, ROUGE, 10);

// ---------------------------------------------------------------- Les nombres décimaux
const COL = ['dizaines', 'unités', 'dixièmes', 'centièmes', 'millièmes'];
const dec = [];
let T = numeration(130, COL, [['5', '2', '3', '7', '4']], { v: 1, fort: 2, h: 130, th: 28 });
dec.push(['valeur-d-un-chiffre', T.s + fleche(T.cx(2), 430, T.cx(2), 345, ROUGE) + texte(400, 490, '3 dixièmes', { c: ROUGE, taille: 54 }) + texte(400, 85, '52,374', { taille: 60 })]);
dec.push(['milliard', rangees([['1 000', 'mille', BLEU, ciel], ['1 000 000', 'un million', VERT, menthe], ['1 000 000 000', 'un milliard', ROUGE, peche]], { taille: 48 })]);
dec.push(['dixieme', accolade(60, 740, 130, '1 unité') + bande(60, 170, 680, 130, 10, [B(1)]) + calcul(400, 430, [['1', '10'], '=', '0,1'], { c: BLEU, taille: 72 })]);
dec.push(['centieme', grille(50, 90, 420, 1) + calcul(630, 260, [['1', '100']], { c: BLEU, taille: 64 }) + texte(630, 420, '= 0,01', { c: BLEU, taille: 60 })]);
dec.push(['millieme', rangees([['1 unité', '10 dixièmes', BLEU, ciel], ['1 dixième', '10 centièmes', VERT, menthe], ['1 centième', '10 millièmes', ROUGE, peche]], { taille: 48 })]);
dec.push(['plusieurs-ecritures', texte(400, 130, '4,107', { c: ROUGE, taille: 84 }) + calcul(400, 270, ['=', '4', '+', ['1', '10'], '+', ['7', '1 000']], { taille: 58 }) + calcul(400, 460, ['=', ['4 107', '1 000']], { taille: 58 })]);
dec.push(['zeros-inutiles', cadre(60, 60, 680, 220, menthe, VERT, 18) + texte(370, 195, '3,5 = 3,50', { c: VERT, taille: 76 }) + vrai(655, 170) + cadre(60, 320, 680, 220, peche, ROUGE, 18) + texte(370, 455, '3,5 = 3,05', { c: ROUGE, taille: 76 }) + faux(655, 430)]);
let D = droite(330, 0, 3, 30, [[0, '0'], [1, '1'], [2, '2'], [3, '3']], { grand: 10, taille: 46 });
dec.push(['demi-droite-graduee', D.s + point(D.x(2.7), 330, ROUGE, 15) + fleche(D.x(2.7), 215, D.x(2.7), 305, ROUGE) + texte(D.x(2.7), 190, '2,7', { c: ROUGE, taille: 60 }) + saut(D.x(2) - 10, D.x(2.7) + 10, 415, 26, '', BLEU) + texte(D.x(2.35), 510, '7 dixièmes', { c: BLEU, taille: 42 })]);
D = droite(150, 2, 3, 10, [[2, '2'], [3, '3']], { suite: false, grand: 10 });
const D1 = D.s + textes([[D.x(2.7) - 28, 112, '2,7'], [D.x(2.8) + 28, 112, '2,8']], { c: ROUGE, taille: 32 });
let D2 = droite(430, 2.7, 2.8, 10, [[2.7, '2,7'], [2.8, '2,8']], { suite: false, grand: 10 });
dec.push(['agrandir', cadre(D.x(2.7), 128, D.x(2.8) - D.x(2.7), 44, '#ffd9c2') + D1 + ligne(D.x(2.7), 180, 70, 400, ROUGE, 4, '10 10') + ligne(D.x(2.8), 180, 730, 400, ROUGE, 4, '10 10') + D2.s + point(D2.x(2.73), 430, ROUGE, 15) + texte(D2.x(2.73), 390, '2,73', { c: ROUGE, taille: 52 }) + texte(400, 560, 'des centièmes', { c: BLEU, taille: 42 })]);
T = numeration(70, ['unités', 'dixièmes', 'centièmes'], [['3', '4', '0'], ['3', '1', '2']], { v: 0, fort: 1, x: 100, l: 600, h: 120, th: 38 });
dec.push(['comparer', T.s + texte(400, 505, '3,4 &gt; 3,12', { c: ROUGE, taille: 76 })]);
D = droite(300, 0, 1, 10, [[0, '0'], [1, '1']], { suite: true, grand: 10 });
dec.push(['ranger', D.s + [0.09, 0.45, 0.5].map((v) => point(D.x(v), 300, ROUGE)).join('') + textes([[D.x(0.09), 250, '0,09'], [D.x(0.45) - 30, 250, '0,45'], [D.x(0.5) + 45, 250, '0,5']], { c: ROUGE, taille: 44 }) + texte(400, 490, '0,09 &lt; 0,45 &lt; 0,5', { taille: 60 })]);
D = droite(280, 2.7, 2.8, 10, [[2.7, '2,7'], [2.8, '2,8']], { suite: false, grand: 10, taille: 46 });
const p273 = point(D.x(2.73), 280, ROUGE, 15) + texte(D.x(2.73), 225, '2,73', { c: ROUGE, taille: 52 });
dec.push(['encadrer', D.s + p273 + texte(400, 480, '2,7 &lt; 2,73 &lt; 2,8', { taille: 62 })]);
dec.push(['intercaler', D.s + Array.from({ length: 9 }, (_, i) => point(D.x(2.71 + i / 100), 280, i === 4 ? ROUGE : VERT)).join('') + texte(D.x(2.75), 225, '2,75', { c: ROUGE, taille: 52 }) + texte(400, 480, '2,7 &lt; 2,75 &lt; 2,8', { taille: 62 })]);
dec.push(['arrondir', D.s + p273 + saut(D.x(2.73), D.x(2.7), 262, -20, '', VERT) + texte(400, 480, '2,73 ≈ 2,7', { c: VERT, taille: 70 })]);
dec.push(['arrondir-au-milieu', D.s + point(D.x(2.75), 280, ROUGE, 15) + texte(D.x(2.75) - 20, 215, '2,75', { c: ROUGE, taille: 52 }) + saut(D.x(2.75), D.x(2.8), 258, -40, '', VERT) + texte(400, 480, '2,75 ≈ 2,8', { c: VERT, taille: 70 })]);

// ---------------------------------------------------------------- Calculer avec des décimaux
const ope = [];
const etapes = (l, { y = 150, pas = 120, taille = 60 } = {}) => l.map(([t, c], i) => texte(400, y + pas * i, t, { c: c ?? encre, taille })).join('');
ope.push(['ordre-de-grandeur', etapes([['12,35 + 4,8'], ['≈ 12 + 5', BLEU], ['≈ 17', VERT]], { y: 180, taille: 76, pas: 130 })]);
ope.push(['additionner', cadre(400 - 31, 70, 62, 410, '#ffd9c2') + posee(214, 150, [['  12,35'.slice(1), encre], ['+ 4,80', encre]], { pas: 110 }) + ligne(190, 300, 560, 300, encre, 6) + posee(214, 400, [[' 17,15', VERT]]) + texte(400, 555, 'virgule sous virgule', { c: ROUGE, taille: 44 })]);
ope.push(['soustraire', cadre(400 - 31, 70, 62, 410, '#ffd9c2') + posee(214, 150, [[' 15,00', encre], ['− 3,75', encre]], { pas: 110 }) + ligne(190, 300, 560, 300, encre, 6) + posee(214, 400, [[' 11,25', VERT]]) + texte(400, 555, '15 = 15,00', { c: ROUGE, taille: 44 })]);
T = numeration(110, COL.slice(0, 4), [['', '3', '7', '2'], ['3', '7', '2', '']], { v: 1, h: 120, th: 34 });
ope.push(['multiplier-par-10', T.s + texte(400, 525, '3,72 × 10 = 37,2', { c: VERT, taille: 60 })]);
T = numeration(110, COL.slice(0, 4), [['4', '5', '', ''], ['', '0', '4', '5']], { v: -1, h: 120, th: 34 });
ope.push(['diviser-par-100', T.s + texte(400, 377, ',', { c: ROUGE, taille: 80 }) + texte(400, 525, '45 ÷ 100 = 0,45', { c: VERT, taille: 60 })]);
ope.push(['multiplier-par-0-1', etapes([['37 × 0,1', BLEU], ['= 37 ÷ 10'], ['= 3,7', VERT]], { y: 180, taille: 76, pas: 130 })]);
{
  const k = 48, x = 110, y = 130; let g = cadre(x, y, 13 * k, 4 * k, ciel);
  for (let i = 1; i < 13; i++) g += ligne(x + k * i, y, x + k * i, y + 4 * k, BLEU, 3);
  for (let i = 1; i < 4; i++) g += ligne(x, y + k * i, x + 13 * k, y + k * i, BLEU, 3);
  ope.push(['aire-d-un-rectangle', g + cadre(x, y, 13 * k, 4 * k, 'none', encre, 0, 6) + texte(x + 6.5 * k, 100, '1,3 m = 13 dm', { taille: 42 }) + texte(52, y + 2 * k - 5, '4 dm', { taille: 38 }) + textes([[400, 420, '13 × 4 = 52 carreaux']], { taille: 48 }) + texte(400, 510, '52 dm² = 0,52 m²', { c: VERT, taille: 54 })]);
}
ope.push(['decomposer', etapes([['1,3 × 0,4', BLEU], ['= 13 × 0,1 × 4 × 0,1'], ['= 52 × 0,01'], ['= 0,52', VERT]], { y: 130, taille: 60, pas: 120 })]);
ope.push(['placer-la-virgule', texte(400, 120, '2,4 × 1,35', { c: BLEU, taille: 72 }) + etapes([['24 × 135 = 3 240'], ['1 + 2 = 3 décimales', ROUGE]], { y: 250, pas: 105, taille: 54 }) + texte(400, 510, '3,240 = 3,24', { c: VERT, taille: 72 })]);
ope.push(['controler', texte(400, 120, '2,4 × 1,35 ≈ 2 × 1,5', { taille: 58 }) + texte(400, 210, '≈ 3', { c: BLEU, taille: 64 }) + cadre(80, 280, 300, 220, menthe, VERT, 18) + cadre(420, 280, 300, 220, peche, ROUGE, 18) + texte(230, 385, '3,24', { c: VERT, taille: 72 }) + vrai(206, 445) + texte(570, 385, '32,4', { c: ROUGE, taille: 72 }) + faux(550, 445)]);
{
  const u = 40, b = (y, n, t, c, f) => cadre(40, y, n * u, 80, f, c, 0, 5) + texte(40 + n * u + 18, y + 55, t, { c, taille: 42, ancre: 'start' });
  ope.push(['plus-petit', b(100, 8, '8', encre, '#eef1f5') + b(250, 4, '8 × 0,5 = 4', ROUGE, peche) + b(400, 12, '8 × 1,5 = 12', VERT, menthe)]);
}
ope.push(['calculer-un-prix', rangees([['prix du kilo', '2,80 €', BLEU, ciel], ['masse', '1,5 kg', ROUGE, peche], ['2,80 € × 1,5', '4,20 €', VERT, menthe]], { taille: 50 })]);
const groupe = (x, y, n, col) => { const w = col * 74, h = Math.ceil(n / col) * 74; return cadre(x, y, w + 16, h + 16, ciel, BLEU, 18) + jetons(x + 45, y + 45, n, col); };
ope.push(['partager', [0, 1, 2, 3].map((i) => groupe(79 + 184 * i, 130, 3, 1)).join('') + textes([0, 1, 2, 3].map((i) => [124 + 184 * i, 420, '3 €']), { c: BLEU, taille: 42 }) + texte(400, 525, '12 € ÷ 4 = 3 €', { c: VERT, taille: 60 })]);
ope.push(['compter-les-parts', [0, 1, 2].map((i) => groupe(70 + 248 * i, 170, 4, 2)).join('') + textes([0, 1, 2].map((i) => [152 + 248 * i, 390, '4 €']), { c: BLEU, taille: 42 }) + texte(400, 505, '12 € ÷ 4 € = 3', { c: VERT, taille: 56 })]);
{
  const u = 14; let b = '';
  for (let i = 0; i < 4; i++) b += cadre(50 + 12 * u * i, 190, 12 * u, 110, i % 2 ? ciel : '#cfe1fb', BLEU, 0, 5);
  b += cadre(50 + 48 * u, 190, 2 * u, 110, '#ffc39f', ROUGE, 0, 5);
  ope.push(['division-euclidienne', accolade(50, 750, 145, '50') + b + textes([0, 1, 2, 3].map((i) => [50 + 12 * u * (i + 0.5), 262, '12']), { c: BLEU, taille: 46 }) + texte(736, 355, '2', { c: ROUGE, taille: 46 }) + texte(400, 480, '50 = 12 × 4 + 2', { taille: 66 })]);
}
ope.push(['reste', [12, 12, 12, 12, 2].map((n, i) => { const x = 25 + 152 * i, c = i < 4 ? BLEU : ROUGE; return cadre(x, 180, 140, 130, i < 4 ? ciel : peche, c, 20, 5) + `<circle cx="${x + 38}" cy="318" r="20" fill="${encre}"/><circle cx="${x + 102}" cy="318" r="20" fill="${encre}"/>`; }).join('') + textes([0, 1, 2, 3].map((i) => [95 + 152 * i, 262, '12']), { c: BLEU, taille: 54 }) + texte(703, 262, '2', { c: ROUGE, taille: 54 }) + texte(400, 470, '5 minibus, pas 4', { c: ROUGE, taille: 60 })]);
{
  const x = 110, c = 56, q = (l, y, o) => textes(l.map(([i, t]) => [x + c * i, y, t]), { taille: 64, ...o });
  ope.push(['division-decimale', q([[0, '1'], [1, '7'], [2, ','], [3, '4']], 130) + q([[4, '0']], 130, { c: gris }) + q([[1, '1'], [3, '4']], 250) + q([[3, '2'], [4, '0']], 370) + q([[4, '0']], 490, { c: ROUGE }) + ligne(400, 60, 400, 510, encre, 6) + ligne(400, 160, 730, 160, encre, 6) + texte(450, 130, '4', { c: BLEU, taille: 64 }) + texte(425, 240, '4,35', { c: VERT, taille: 72, ancre: 'start' })]);
}
ope.push(['verifier', etapes([['17,4 ÷ 4 = 4,35'], ['4,35 × 4 = 17,4', VERT]], { y: 240, pas: 150, taille: 74 })]);

// ---------------------------------------------------------------- Les fractions
const fra = [];
fra.push(['fraction', bande(60, 90, 680, 130, 4, [B(3)]) + calcul(170, 400, [['3', '4']], { c: BLEU, taille: 90 }) + textes([[270, 375, '3 parts coloriées'], [270, 480, '4 parts égales en tout']], { ancre: 'start', taille: 42 })]);
fra.push(['plus-grande-que-1', bande(40, 130, 340, 120, 4, [B(4)]) + bande(420, 130, 340, 120, 4, [B(3)]) + calcul(400, 400, [['7', '4'], '=', '1', '+', ['3', '4']], { taille: 80 })]);
fra.push(['quotient', [0, 1, 2].map((i) => bande(60, 60 + 95 * i, 430, 70, 4, [B(1)])).join('') + texte(640, 170, '3 bandes', { taille: 40 }) + texte(640, 225, 'pour 4 enfants', { taille: 36 }) + calcul(400, 450, ['3', '÷', '4', '=', ['3', '4']], { c: BLEU, taille: 80 })]);
{
  const x = 70, u = 220; let s = '';
  for (let i = 0; i < 4; i++) s += cadre(x + (3 * u * i) / 4, 170, (3 * u) / 4, 100, i % 2 ? '#8fe0c8' : '#9fc3f7', encre, 0, 5);
  for (let i = 0; i <= 3; i++) s += ligne(x + u * i, 290, x + u * i, 325, encre, 5);
  fra.push(['definition-du-quotient', s + ligne(x, 307, x + 3 * u, 307, encre, 5) + textes([0, 1, 2, 3].map((i) => [x + u * i, 370, i]), { taille: 42 }) + [0, 1, 2, 3].map((i) => calcul(x + (3 * u * (i + 0.5)) / 4, 100, [['3', '4']], { c: i % 2 ? VERT : BLEU, taille: 40 })).join('') + calcul(400, 485, ['4', '×', ['3', '4'], '=', '3'], { taille: 76 })]);
}
fra.push(['nombre-a-trouver', texte(400, 190, '7 × ? = 5', { taille: 90 }) + calcul(400, 390, ['?', '=', ['5', '7']], { c: VERT, taille: 90 })]);
D = droite(260, 0, 2, 8, [[0, '0'], [1, '1'], [2, '2']], { grand: 4, taille: 50 });
fra.push(['placer-une-fraction', D.s + [0.75, 1.75].map((v) => point(D.x(v), 260, ROUGE, 15) + calcul(D.x(v), 165, [[4 * v, '4']], { c: ROUGE, taille: 54 })).join('') + texte(400, 470, '1 unité = 4 quarts', { c: BLEU, taille: 54 })]);
D = droite(250, 0, 1, 3, [[0, '0'], [1, '1']], { suite: false, taille: 50 });
fra.push(['graduer-un-segment', accolade(70, 730, 110, '12 cm') + D.s + [0, 1, 2].map((i) => texte(180 + 220 * i, 225, '4 cm', { c: BLEU, taille: 40 })).join('') + point(D.x(2 / 3), 250, ROUGE, 15) + calcul(D.x(2 / 3), 340, [['2', '3']], { c: ROUGE, taille: 54 }) + texte(400, 510, '12 cm ÷ 3 = 4 cm', { c: BLEU, taille: 58 })]);
fra.push(['trois-sortes', [[['8', '4'], '2', 'entier', VERT, menthe], [['3', '4'], '0,75', 'décimal non entier', BLEU, ciel], [['1', '3'], '0,333…', 'pas décimal', ROUGE, peche]].map(([f, v, t, c, fond], i) => cadre(40, 40 + 180 * i, 720, 160, fond, 'none', 16) + calcul(230, 120 + 180 * i, [f, i === 2 ? '≈' : '=', i === 2 ? '0,333' : v], { taille: 56 }) + texte(565, 135 + 180 * i, t, { c, taille: 38 })).join('')]);
const barres = (l, { x = 170, L = 580, h = 100, y0 = 60, pas = 150, t = 50 } = {}) => l.map(([a, b, m], i) => calcul(90, y0 + h / 2 + pas * i, [[a, b]], { taille: t }) + bande(x, y0 + pas * i, L, h, b, [m(a)])).join('');
fra.push(['fractions-egales', barres([[1, 2, B], [2, 4, B], [4, 8, B]]) + texte(400, 560, 'la même longueur', { c: BLEU, taille: 48 })]);
fra.push(['simplifier', calcul(400, 300, [['6', '8'], '=', ['3', '4']], { taille: 110 }) + saut(275, 530, 185, -45, '÷ 2') + saut(275, 530, 430, 45, '÷ 2')]);
fra.push(['meme-denominateur', barres([[3, 5, B], [4, 5, V]], { pas: 170, y0: 70 }) + calcul(400, 480, [['3', '5'], '<', ['4', '5']], { c: ROUGE, taille: 70 })]);
fra.push(['meme-numerateur', barres([[3, 4, V], [3, 8, B]], { pas: 170, y0: 70 }) + calcul(400, 480, [['3', '4'], '>', ['3', '8']], { c: ROUGE, taille: 70 })]);
{
  const x = 150, u = 75, ba = (y, n, m) => calcul(75, y + 45, [[n, '6']], { taille: 44 }) + bande(x, y, u * n, 90, n, [m(n)]);
  fra.push(['comparer-a-1', ba(110, 5, B) + ba(270, 6, V) + ba(430, 7, P) + ligne(x + 6 * u, 75, x + 6 * u, 550, ROUGE, 5, '14 12') + texte(x + 6 * u, 58, '1', { c: ROUGE, taille: 50 }) + textes([[710, 170, '&lt; 1'], [710, 330, '= 1'], [735, 490, '&gt; 1']], { taille: 44 })]);
}
fra.push(['meme-partage', barres([[2, 3, B], [4, 6, B], [5, 6, V]], { pas: 135, y0: 40, h: 90, t: 42 }) + calcul(400, 510, [['2', '3'], '=', ['4', '6'], '<', ['5', '6']], { c: ROUGE, taille: 60 })]);
fra.push(['additionner', bande(60, 100, 680, 130, 7, [B(2), V(3)]) + calcul(400, 390, [['2', '7'], '+', ['3', '7'], '=', ['5', '7']], { taille: 80 })]);
fra.push(['denominateurs-differents', bande(60, 60, 680, 90, 3, [B(1)]) + bande(60, 180, 680, 90, 6, [B(2), V(1)]) + calcul(400, 360, [['1', '3'], '+', ['1', '6']], { taille: 56 }) + calcul(400, 500, ['=', ['2', '6'], '+', ['1', '6'], '=', ['3', '6']], { c: VERT, taille: 56 })]);
fra.push(['soustraire', bande(60, 90, 680, 130, 8, [B(5), [3, encre, '#e3e7ed']]) + ligne(490, 210, 735, 100, ROUGE, 6) + calcul(400, 380, ['1', '−', ['3', '8'], '=', ['8', '8'], '−', ['3', '8'], '=', ['5', '8']], { taille: 64 })]);
fra.push(['multiplier-par-un-entier', bande(40, 110, 350, 120, 5, [B(2), V(2), P(1)]) + bande(410, 110, 350, 120, 5, [P(1)]) + calcul(400, 390, ['3', '×', ['2', '5'], '=', ['6', '5']], { taille: 80 })]);
fra.push(['fraction-d-un-nombre', [0, 1, 2].map((i) => cadre(70 + 235 * i, 70, 190, 190, i < 2 ? ciel : '#f3f4f6', i < 2 ? BLEU : gris, 18, 5) + jetons(125 + 235 * i, 125, 4, 2, { pas: 80, t: 30, fond: () => (i < 2 ? '#9fc3f7' : blanc) })).join('') + textes([[400, 370, '12 ÷ 3 = 4'], [400, 440, '4 × 2 = 8']], { taille: 50 }) + texte(400, 545, 'deux tiers de 12 = 8', { c: BLEU, taille: 54 })]);
fra.push(['partager-un-gateau', bande(60, 130, 680, 130, 8, [B(2), V(3), P(3)]) + texte(145, 95, 'matin', { c: BLEU, taille: 40 }) + texte(357, 95, 'midi', { c: VERT, taille: 40 }) + texte(612, 95, 'reste', { c: ROUGE, taille: 40 }) + calcul(145, 355, [['2', '8']], { c: BLEU, taille: 54 }) + calcul(357, 355, [['3', '8']], { c: VERT, taille: 54 }) + calcul(612, 355, [['3', '8']], { c: ROUGE, taille: 54 }) + texte(400, 520, '8 parts en tout', { taille: 48 })]);

// ---------------------------------------------------------------- Les pourcentages
const pct = [];
pct.push(['pourcentage', grille(50, 90, 420, 25) + texte(635, 270, '25 %', { c: BLEU, taille: 84 }) + textes([[635, 350, '25 carreaux'], [635, 400, 'sur 100']], { taille: 40 })]);
pct.push(['trois-ecritures', calcul(400, 290, ['25 %', '=', ['25', '100'], '=', '0,25'], { c: BLEU, taille: 76 })]);
{
  const ba = (y, p, t, fd) => cadre(170, y, 5.8 * p, 72, fd) + cadre(170, y, 580, 72, 'none', encre, 0, 5) + texte(190, y + 50, t, { ancre: 'start', taille: 36 });
  pct.push(['pourcentages-reperes', ba(50, 100, 'le tout', '#9fc3f7') + ba(155, 75, 'trois quarts', '#8fe0c8') + ba(260, 50, 'la moitié', '#ffc39f') + ba(365, 25, '', '#d9c0ee') + texte(337, 415, 'un quart', { ancre: 'start', taille: 36 }) + ba(470, 10, '', '#ffd27a') + texte(250, 520, 'un dixième', { ancre: 'start', taille: 36 }) + textes([[88, 100, '100 %'], [88, 205, '75 %'], [88, 310, '50 %'], [88, 415, '25 %'], [88, 520, '10 %']], { taille: 42 })]);
}
pct.push(['calculer-une-proportion', jetons(67, 80, 20, 10, { pas: 74, t: 28, fond: (i) => (i < 12 ? '#9fc3f7' : blanc) }) + texte(400, 270, '12 élèves sur 20', { taille: 48 }) + calcul(400, 400, [['12', '20'], '=', ['60', '100'], '=', '60 %'], { c: BLEU, taille: 68 })]);
pct.push(['le-tout', accolade(60, 740, 130, '100 %', encre, 50) + bande(60, 180, 680, 150, 10, [B(6), P(4)]) + texte(264, 400, '60 %', { c: BLEU, taille: 60 }) + texte(604, 400, '40 %', { c: ROUGE, taille: 60 }) + texte(400, 520, '100 − 60 = 40', { taille: 54 })]);
pct.push(['comparer', calcul(80, 140, [['8', '10']], { taille: 46 }) + bande(150, 90, 440, 100, 10, [V(8)]) + calcul(80, 330, [['15', '20']], { taille: 46 }) + bande(150, 280, 440, 100, 20, [B(15)]) + texte(685, 160, '80 %', { c: VERT, taille: 54 }) + texte(685, 350, '75 %', { c: BLEU, taille: 54 }) + texte(400, 510, '80 % &gt; 75 %', { c: ROUGE, taille: 64 })]);
pct.push(['dix-pour-cent', accolade(60, 740, 130, '80 €', encre, 50) + bande(60, 180, 680, 130, 10, [B(1)]) + texte(94, 370, '8 €', { c: BLEU, taille: 46 }) + texte(400, 490, '10 % de 80 € = 8 €', { c: BLEU, taille: 62 })]);
pct.push(['par-etapes', rangees([['100 %', '80 €', encre, '#eef1f5'], ['10 %', '8 €', BLEU, ciel], ['30 %', '8 € × 3 = 24 €', VERT, menthe], ['5 %', '8 € ÷ 2 = 4 €', ROUGE, peche]], { taille: 46 })]);
pct.push(['multiplier', texte(400, 110, '35 % de 80', { c: BLEU, taille: 68 }) + calcul(400, 250, ['=', ['35', '100'], '×', '80'], { taille: 64 }) + texte(400, 420, '= 2 800 ÷ 100', { taille: 64 }) + texte(400, 530, '= 28', { c: VERT, taille: 76 })]);
pct.push(['reduction', accolade(60, 740, 120, '45 €', encre, 50) + bande(60, 170, 680, 130, 5, [V(4), P(1)]) + texte(332, 370, '36 € à payer', { c: VERT, taille: 46 }) + texte(672, 370, '− 9 €', { c: ROUGE, taille: 46 }) + texte(400, 500, '20 % de 45 € = 9 €', { c: ROUGE, taille: 58 })]);
pct.push(['augmentation', cadre(60, 170, 600, 130, '#9fc3f7', encre, 0, 5) + cadre(660, 170, 60, 130, '#ffc39f', encre, 0, 5) + accolade(60, 720, 120, '33 €', VERT, 50) + texte(360, 252, '30 €', { taille: 54 }) + texte(690, 370, '+ 3 €', { c: ROUGE, taille: 46 }) + texte(400, 500, '10 % de 30 € = 3 €', { c: ROUGE, taille: 58 })]);
pct.push(['le-tout-change', bande(60, 110, 220, 100, 2, [B(1)]) + bande(60, 310, 660, 100, 2, [B(1)]) + texte(310, 175, '50 % de 20 € = 10 €', { ancre: 'start', taille: 44 }) + texte(60, 480, '50 % de 60 € = 30 €', { ancre: 'start', taille: 44 })]);

// ---------------------------------------------------------------- Outils des leçons de grandeurs, de géométrie et de données
const cercle = (x, y, R, c = BLEU, ep = 6, fond = 'none', tirets = '') => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}" fill="${fond}" stroke="${c}" stroke-width="${ep}"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
const poly = (pts, fond = ciel, c = encre, ep = 5) => `<polygon points="${pts.map((p) => p.map(r).join(',')).join(' ')}" fill="${fond}" stroke="${c}" stroke-width="${ep}" stroke-linejoin="round"/>`;
const barre = (x, y, l, h, t, fond, taille = 42) => cadre(x, y, l, h, fond, encre, 0, 5) + (t ? texte(x + l / 2, y + h / 2 + taille * 0.36, t, { taille }) : '');
const seg = (a, b, c = encre, ep = 6, t = '') => ligne(a[0], a[1], b[0], b[1], c, ep, t);
const mil = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
/** Marque d'égalité de longueur : n petits traits au milieu de [ab]. */
const egal = (a, b, n = 2, c = ROUGE) => { const u = unit(a, b), m = mil(a, b); let s = ''; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 11, x = m[0] + u[0] * k, y = m[1] + u[1] * k; s += ligne(x - u[1] * 14, y + u[0] * 14, x + u[1] * 14, y - u[0] * 14, c, 5); } return s; };
/** Petit carré d'angle droit en p, entre les directions u et v. */
const droit = (p, u, v, t = 26, c = ROUGE) => `<path d="M${r(p[0] + u[0] * t)} ${r(p[1] + u[1] * t)}L${r(p[0] + (u[0] + v[0]) * t)} ${r(p[1] + (u[1] + v[1]) * t)}L${r(p[0] + v[0] * t)} ${r(p[1] + v[1] * t)}" fill="none" stroke="${c}" stroke-width="5"/>`;
/** Symétrique de p par rapport à la droite (ab). */
const sym = (p, a, b) => { const u = unit(a, b), k = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1], h = [a[0] + u[0] * k, a[1] + u[1] * k]; return { h, s: [2 * h[0] - p[0], 2 * h[1] - p[1]] }; };
const arc = (c, R, d1, d2, col = VERT) => { const p = (d) => [c[0] + R * Math.cos((d * Math.PI) / 180), c[1] + R * Math.sin((d * Math.PI) / 180)], a = p(d1), b = p(d2); return `<path d="M${a.map(r).join(' ')}A${r(R)} ${r(R)} 0 0 1 ${b.map(r).join(' ')}" fill="none" stroke="${col}" stroke-width="5"/>`; };
/** Assemblage de cubes : H[y][x] = hauteur de la pile ; y grand = devant. */
const cubes = (ox, oy, a, H, couleur = () => null) => {
  const c = Math.cos(Math.PI / 6), P = (x, y, z) => [ox + (x - y) * a * c, oy + (x + y) * a * 0.5 - z * a], l = [];
  H.forEach((L, y) => L.forEach((h, x) => { for (let z = 0; z < h; z++) l.push([x, y, z]); }));
  l.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]);
  return l.map(([x, y, z]) => { const f = couleur(x, y, z) ?? ['#e4efff', '#9fc3f7', '#6fa3ea']; return poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], f[0], encre, 4) + poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], f[1], encre, 4) + poly([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], f[2], encre, 4); }).join('');
};
const TV = ['#d7f6ec', '#8fe0c8', '#4fbf9f'], TO = ['#ffe8d9', '#ffc39f', '#f29a68'];
const cases = (x, y, k, l, fond = '#9fc3f7') => l.map(([i, j, t]) => cadre(x + i * k, y + j * k, k, k, fond, encre, 0, 5)).join('') + (l[0][2] !== undefined ? textes(l.map(([i, j, t]) => [x + (i + 0.5) * k, y + (j + 0.5) * k + 17, t]), { taille: 48 }) : '');
/** Tableau simple : première ligne en en-tête ; fonds = couleur par ligne. */
const table = (y, lignes, larg, { h = 74, taille = 38, fonds = {} } = {}) => {
  const L = larg.reduce((a, b) => a + b), x = (800 - L) / 2, xs = larg.map((_, i) => x + larg.slice(0, i).reduce((a, b) => a + b, 0)); let s = '';
  lignes.forEach((l, j) => { s += cadre(x, y + j * h, L, h, fonds[j] ?? (j ? blanc : ciel)) + textes(l.map((t, i) => [xs[i] + larg[i] / 2, y + j * h + h / 2 + 14, t]), { taille, c: j ? encre : BLEU }) + ligne(x, y + j * h, x + L, y + j * h, encre, 3); });
  for (let i = 1; i < larg.length; i++) s += ligne(xs[i], y, xs[i], y + h * lignes.length, encre, 3);
  return s + cadre(x, y, L, h * lignes.length, 'none', encre, 0, 5);
};

// ---------------------------------------------------------------- Schémas et motifs
const alg = [];
alg.push(['nombre-inconnu', cadre(130, 200, 120, 120, peche, ROUGE, 14, 6) + texte(190, 283, '?', { c: ROUGE, taille: 76 }) + texte(450, 287, '+ 5 = 12', { taille: 84 }) + texte(400, 470, '? = 7', { c: VERT, taille: 76 })]);
alg.push(['schema-en-barre', texte(40, 175, 'Léa', { ancre: 'start', taille: 42 }) + texte(40, 335, 'Tom', { ancre: 'start', taille: 42 }) + barre(150, 110, 360, 100, '12', '#9fc3f7', 50) + barre(150, 270, 360, 100, '12', '#9fc3f7', 50) + barre(510, 270, 150, 100, '5', '#ffc39f', 50) + texte(400, 490, '12 + 5 = 17', { c: VERT, taille: 66 })]);
const troisStylos = (y) => [0, 1, 2].map((i) => barre(60 + 185.5 * i, y, 185.5, 110, '?', '#9fc3f7', 56)).join('') + barre(616.5, y, 123.5, 110, '2 €', '#ffc39f', 46);
alg.push(['parts-egales', accolade(60, 740, 170, '11 €', encre, 56) + troisStylos(220) + textes([[338, 400, '3 stylos'], [678, 400, '1 gomme']], { taille: 42 })]);
alg.push(['enlever-puis-partager', [0, 1, 2].map((i) => barre(60 + 185.5 * i, 170, 185.5, 110, '3 €', '#8fe0c8', 50)).join('') + accolade(60, 616.5, 120, '9 €', encre, 54) + textes([[400, 410, '11 € − 2 € = 9 €']], { taille: 60 }) + texte(400, 510, '9 € ÷ 3 = 3 €', { c: VERT, taille: 60 })]);
alg.push(['deux-fois-plus', texte(30, 165, 'Ali', { ancre: 'start', taille: 42 }) + texte(30, 315, 'Zoé', { ancre: 'start', taille: 42 }) + barre(140, 100, 230, 100, '6', '#8fe0c8', 50) + barre(140, 250, 230, 100, '6', '#8fe0c8', 50) + barre(370, 250, 230, 100, '6', '#8fe0c8', 50) + texte(700, 240, '18', { taille: 64 }) + ligne(640, 100, 640, 350, encre, 6) + texte(400, 485, '18 ÷ 3 = 6', { c: VERT, taille: 66 })]);
alg.push(['ecart', texte(30, 165, 'Ali', { ancre: 'start', taille: 42 }) + texte(30, 315, 'Zoé', { ancre: 'start', taille: 42 }) + barre(140, 100, 280, 100, '8', '#8fe0c8', 50) + barre(140, 250, 280, 100, '8', '#8fe0c8', 50) + barre(420, 250, 140, 100, '4', '#ffc39f', 50) + ligne(620, 100, 620, 350, encre, 6) + texte(690, 240, '20', { taille: 64 }) + texte(400, 450, '20 − 4 = 16', { taille: 56 }) + texte(400, 535, '16 ÷ 2 = 8', { c: VERT, taille: 56 })]);
const tri = (x, y, s, n) => { const h = (s * Math.sqrt(3)) / 2; let t = ''; for (let i = 0; i < n; i++) { const a = x + (i * s) / 2, haut = i % 2 === 0; const A = [a, haut ? y : y - h], B2 = [a + s, haut ? y : y - h], C = [a + s / 2, haut ? y - h : y]; if (i === 0) t += seg(A, C, BLEU, 8); t += seg(A, B2, haut ? ROUGE : ROUGE, 8) + seg(C, B2, ROUGE, 8); } return t; };
const motifT = tri(50, 240, 110, 1) + tri(240, 240, 110, 2) + tri(500, 240, 110, 3);
alg.push(['motif-evolutif', motifT + textes([[105, 320, 'étape 1'], [322, 320, 'étape 2'], [610, 320, 'étape 3']], { taille: 38 }) + textes([[105, 440, '3'], [322, 440, '5'], [610, 440, '7']], { c: ROUGE, taille: 76 }) + texte(400, 535, 'allumettes', { taille: 42 })]);
alg.push(['regularite', textes([[130, 330, '3'], [310, 330, '5'], [490, 330, '7'], [670, 330, '9']], { taille: 96 }) + [130, 310, 490].map((x) => saut(x + 5, x + 175, 235, -45, '')).join('') + textes([[220, 165, '+ 2'], [400, 165, '+ 2'], [580, 165, '+ 2']], { c: ROUGE, taille: 48 }) + texte(400, 490, 'toujours + 2', { c: VERT, taille: 58 })]);
alg.push(['structure', tri(250, 210, 150, 3) + texte(400, 350, 'étape 3', { taille: 46 }) + texte(400, 450, '1 + 2 × 3 = 7', { c: VERT, taille: 72 }) + texte(400, 540, '1 bleue, puis 3 fois 2 rouges', { taille: 40 })]);
alg.push(['etape-lointaine', table(90, [['étape', 'calcul', 'allumettes'], ['3', '1 + 2 × 3', '7'], ['10', '1 + 2 × 10', '21'], ['20', '1 + 2 × 20', '41']], [180, 320, 230], { h: 105, taille: 44, fonds: { 3: menthe } })]);
alg.push(['retrouver-l-etape', rangees([['allumettes', '61', BLEU, ciel], ['61 − 1', '60', ROUGE, peche], ['60 ÷ 2', 'étape 30', VERT, menthe]], { taille: 54 })]);
alg.push(['motif-en-carre', [1, 2, 3].map((n, i) => { const x = [70, 240, 480][i]; let s = ''; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) s += cadre(x + a * 80, 280 - b * 80, 80, 80, a === n - 1 || b === n - 1 ? '#ffc39f' : '#9fc3f7', encre, 0, 5); return s; }).join('') + textes([[110, 455, '1'], [320, 455, '4'], [600, 455, '9']], { c: ROUGE, taille: 60 }) + textes([[110, 395, 'étape 1'], [320, 395, 'étape 2'], [600, 395, 'étape 3']], { taille: 34 }) + texte(400, 545, 'étape 4 : 4 × 4 = 16', { c: VERT, taille: 50 })]);

// ---------------------------------------------------------------- Périmètres, aires et durées
const per = [];
per.push(['perimetre', cadre(180, 160, 440, 240, ciel, ROUGE, 0, 12) + texte(400, 130, '5 cm', { taille: 46 }) + texte(110, 295, '3 cm', { taille: 46 }) + texte(400, 505, '5 + 3 + 5 + 3 = 16 cm', { c: ROUGE, taille: 58 })]);
per.push(['formule-du-rectangle', cadre(180, 90, 440, 220, ciel, encre, 0, 7) + texte(400, 215, 'P = 2 × (L + ℓ)', { c: ROUGE, taille: 52 }) + texte(400, 70, 'L', { c: BLEU, taille: 48 }) + texte(145, 215, 'ℓ', { c: VERT, taille: 48 }) + texte(400, 410, 'L = 5 cm et ℓ = 3 cm', { taille: 46 }) + texte(400, 510, '2 × (5 + 3) = 16 cm', { c: ROUGE, taille: 58 })]);
per.push(['tour-du-disque', cercle(165, 180, 75, ROUGE, 9, ciel) + ligne(90, 180, 240, 180, BLEU, 7) + texte(165, 165, 'd', { c: BLEU, taille: 40 }) + ligne(90, 390, 90 + 150 * Math.PI, 390, ROUGE, 9) + [0, 1, 2, 3].map((i) => ligne(90 + 150 * i, 368, 90 + 150 * i, 412, BLEU, 6)).join('') + textes([[165, 350, 'd'], [315, 350, 'd'], [465, 350, 'd']], { c: BLEU, taille: 42 }) + texte(400, 515, 'un peu plus de 3 diamètres', { c: ROUGE, taille: 48 }) + texte(520, 195, 'le tour, déroulé', { taille: 40 })]);
per.push(['nombre-pi', table(80, [['diamètre', 'périmètre'], ['1 cm', '≈ 3,14 cm'], ['2 cm', '≈ 6,28 cm'], ['10 cm', '≈ 31,4 cm']], [300, 380], { h: 85, taille: 46 }) + texte(400, 520, 'π ≈ 3,14', { c: ROUGE, taille: 76 })]);
per.push(['avec-le-diametre', cercle(200, 270, 150, ROUGE, 10, ciel) + ligne(50, 270, 350, 270, BLEU, 7) + texte(200, 250, '6 cm', { c: BLEU, taille: 46 }) + texte(585, 190, 'P = π × d', { c: ROUGE, taille: 60 }) + texte(585, 290, '≈ 3,14 × 6', { taille: 52 }) + texte(585, 380, '≈ 18,84 cm', { c: VERT, taille: 52 })]);
per.push(['avec-le-rayon', cercle(200, 270, 150, ROUGE, 10, ciel) + ligne(200, 270, 350, 270, BLEU, 7) + point(200, 270, encre, 9) + texte(275, 250, '3 cm', { c: BLEU, taille: 42 }) + texte(585, 190, 'd = 2 × r', { c: BLEU, taille: 60 }) + texte(585, 290, '= 2 × 3 cm', { taille: 52 }) + texte(585, 380, '= 6 cm', { c: VERT, taille: 52 })]);
per.push(['figure-composee', `<path d="M130 90H430A100 100 0 0 1 430 290H130Z" fill="${ciel}" stroke="${ROUGE}" stroke-width="10"/>` + ligne(430, 95, 430, 285, gris, 4, '10 10') + textes([[280, 75, '6 cm'], [280, 335, '6 cm'], [75, 205, '4 cm']], { taille: 40 }) + texte(650, 205, '≈ 6,28 cm', { c: BLEU, taille: 40 }) + texte(400, 430, '6 + 4 + 6 = 16', { taille: 50 }) + texte(400, 520, 'en tout : ≈ 22,28 cm', { c: ROUGE, taille: 54 })]);
{
  const g = (x, y, a, b, k, f = '#9fc3f7') => { let s = cadre(x, y, a * k, b * k, f); for (let i = 1; i < a; i++) s += ligne(x + i * k, y, x + i * k, y + b * k, encre, 3); for (let i = 1; i < b; i++) s += ligne(x, y + i * k, x + a * k, y + i * k, encre, 3); return s + cadre(x, y, a * k, b * k, 'none', encre, 0, 6); };
  per.push(['aire-du-rectangle', g(200, 90, 5, 3, 80) + texte(400, 70, 'L = 5 cm', { taille: 42 }) + texte(100, 225, 'ℓ = 3 cm', { taille: 42 }) + texte(400, 420, 'A = L × ℓ', { c: BLEU, taille: 56 }) + texte(400, 520, '5 × 3 = 15 cm²', { c: VERT, taille: 60 })]);
  per.push(['aire-du-carre', g(260, 80, 4, 4, 70) + texte(400, 62, '4 cm', { taille: 42 }) + texte(400, 440, 'A = c × c', { c: BLEU, taille: 56 }) + texte(400, 535, '4 × 4 = 16 cm²', { c: VERT, taille: 60 })]);
  per.push(['convertir-une-aire', grille(50, 90, 400, 10) + texte(250, 70, '1 m = 10 dm', { taille: 40 }) + texte(630, 240, '1 m² =', { taille: 50 }) + texte(630, 310, '100 dm²', { c: BLEU, taille: 54 }) + texte(400, 555, '10 dm² = 0,1 m²', { c: VERT, taille: 48 })]);
  per.push(['decouper', cadre(120, 80, 250, 250, '#9fc3f7', encre, 0, 6) + cadre(370, 180, 150, 150, '#8fe0c8', encre, 0, 6) + textes([[245, 220, '25'], [445, 270, '9']], { taille: 56 }) + textes([[245, 65, '5 cm'], [65, 215, '5 cm'], [445, 165, '3 cm'], [580, 268, '3 cm']], { taille: 38 }) + texte(400, 460, '25 + 9 = 34 cm²', { c: VERT, taille: 64 })]);
  per.push(['perimetre-ou-aire', g(60, 200, 5, 1, 66, '#ffc39f') + g(500, 110, 3, 3, 66, '#8fe0c8') + textes([[225, 380, 'tour : 12 cm'], [599, 380, 'tour : 12 cm']], { c: ROUGE, taille: 42 }) + textes([[225, 460, 'aire : 5 cm²'], [599, 460, 'aire : 9 cm²']], { c: BLEU, taille: 42 })]);
}
{
  const x = (m) => 70 + ((m - 580) * 660) / 95, y = 270, m = [580, 600, 660, 675];
  per.push(['avancer-par-etapes', ligne(70, y, 730, y, encre, 6) + m.map((t) => ligne(x(t), y - 20, x(t), y + 20, encre, 6)).join('') + textes([[x(580) + 15, 335, '9 h 40'], [x(600) + 5, 385, '10 h'], [x(660) - 25, 335, '11 h'], [x(675) - 5, 385, '11 h 15']], { taille: 36 }) + saut(x(580), x(600), 240, -35, '') + saut(x(600), x(660), 240, -55, '') + saut(x(660), x(675), 240, -35, '') + textes([[x(590), 165, '20 min'], [x(630), 160, '1 h'], [x(667.5) - 5, 165, '15 min']], { c: ROUGE, taille: 38 }) + texte(400, 505, '1 h 35 min', { c: VERT, taille: 70 })]);
}
per.push(['ajouter-des-durees', etapes([['2 h 45 + 1 h 30'], ['= 3 h 75', ROUGE], ['= 3 h + 1 h 15'], ['= 4 h 15', VERT]], { y: 130, taille: 66, pas: 120 })]);
per.push(['soustraire-des-durees', etapes([['4 h 10 − 1 h 25'], ['= 3 h 70 − 1 h 25', ROUGE], ['= 2 h 45', VERT]], { y: 180, taille: 66, pas: 135 })]);
{
  const h = (x, f, t, c) => { const R = 95, a = f * 2 * Math.PI, p = [x + R * Math.sin(a), 180 - R * Math.cos(a)]; return cercle(x, 180, R, encre, 6, blanc) + `<path d="M${x} 180V${180 - R}A${R} ${R} 0 ${f > 0.5 ? 1 : 0} 1 ${p.map(r).join(' ')}Z" fill="${c}" stroke="${encre}" stroke-width="5"/>`; };
  per.push(['heures-decimales', h(140, 0.25, '', '#9fc3f7') + h(400, 0.5, '', '#8fe0c8') + h(660, 0.75, '', '#ffc39f') + textes([[140, 350, '0,25 h'], [400, 350, '0,5 h'], [660, 350, '0,75 h']], { taille: 48 }) + textes([[140, 430, '15 min'], [400, 430, '30 min'], [660, 430, '45 min']], { c: VERT, taille: 48 }) + texte(400, 540, '1,5 h = 1 h 30 min', { c: ROUGE, taille: 52 })]);
}
per.push(['passer-minuit', ligne(70, 270, 730, 270, encre, 6) + [70, 190, 730].map((x) => ligne(x, 250, x, 290, encre, 6)).join('') + textes([[80, 340, '22 h 30'], [190, 385, 'minuit'], [700, 340, '6 h 45']], { taille: 40 }) + saut(70, 190, 240, -40, '') + saut(190, 730, 240, -55, '') + textes([[130, 160, '1 h 30'], [460, 150, '6 h 45']], { c: ROUGE, taille: 42 }) + texte(400, 490, '1 h 30 + 6 h 45 = 8 h 15', { c: VERT, taille: 54 })]);

// ---------------------------------------------------------------- Cercle, médiatrice et symétrie
const geo = [];
const nom = (p, t, dx = 0, dy = -24, c = encre) => [p[0] + dx, p[1] + dy, t];
{
  const A = [150, 330], Bq = [650, 230], M = mil(A, Bq);
  geo.push(['distance', `<path d="M150 330C250 60 480 520 650 230" fill="none" stroke="${gris}" stroke-width="5" stroke-dasharray="12 12"/>` + seg(A, Bq, ROUGE, 9) + point(...A, encre) + point(...Bq, encre) + textes([nom(A, 'A', -35, 10), nom(Bq, 'B', 38, 10)], { taille: 54 }) + texte(400, 500, 'le chemin le plus court', { c: ROUGE, taille: 50 })]);
  geo.push(['milieu', seg(A, Bq, encre, 7) + egal(A, M) + egal(M, Bq) + point(...A, encre) + point(...Bq, encre) + point(...M, ROUGE, 15) + textes([nom(A, 'A', -10, -28), nom(Bq, 'B', 10, -28)], { taille: 54 }) + texte(M[0], M[1] - 34, 'M', { c: ROUGE, taille: 54 }) + texte(400, 500, 'AM = MB', { c: ROUGE, taille: 66 })]);
}
{
  const O = [260, 290], R = 200, p = (d, k = 1) => [O[0] + k * R * Math.cos((d * Math.PI) / 180), O[1] + k * R * Math.sin((d * Math.PI) / 180)];
  geo.push(['cercle', cercle(...O, R, gris, 4, 'none', '8 12') + Array.from({ length: 16 }, (_, i) => point(...p(i * 22.5 + 11), BLEU, 11)).join('') + seg(O, p(-33.5), ROUGE, 6) + point(...O, encre) + texte(O[0] - 32, O[1] + 14, 'O', { taille: 50 }) + texte(O[0] + 55, O[1] - 75, '3 cm', { c: ROUGE, taille: 38 }) + textes([[640, 260, 'tous les points'], [640, 320, 'à 3 cm de O']], { taille: 40 })]);
  geo.push(['disque', cercle(...O, R, BLEU, 8, '#9fc3f7') + point(...O, encre) + point(...p(200, 0.55), VERT) + point(...p(-40), BLEU, 14) + point(...p(25, 1.25), ROUGE) + texte(O[0] + 34, O[1] + 14, 'O', { taille: 48 }) + textes([[565, 165, 'sur le cercle']], { c: BLEU, taille: 40 }) + texte(575, 410, 'dehors', { c: ROUGE, taille: 40 }) + texte(...p(200, 0.55).map((v, i) => v + (i ? 55 : 10)), 'dedans', { c: VERT, taille: 40 })]);
  geo.push(['rayon-et-diametre', cercle(...O, R, encre, 7, ciel) + seg(p(180), p(0), BLEU, 9) + seg(O, p(-60), ROUGE, 9) + point(...O, encre) + texte(230, 345, 'diamètre 6 cm', { c: BLEU, taille: 40 }) + texte(O[0] + 75, O[1] - 70, '3 cm', { c: ROUGE, taille: 40, ancre: 'start' }) + texte(640, 270, 'd = 2 × r', { taille: 54 })]);
  const C1 = p(-150), C2 = p(-20);
  geo.push(['corde', cercle(...O, R, encre, 7, ciel) + seg(C1, C2, ROUGE, 9) + seg(p(150), p(-30), BLEU, 6, '14 12') + point(...O, encre) + point(...C1, ROUGE) + point(...C2, ROUGE) + textes([[640, 200, 'corde']], { c: ROUGE, taille: 54 }) + texte(640, 330, 'diamètre', { c: BLEU, taille: 48 })]);
  geo.push(['a-moins-de', cercle(280, 290, 180, BLEU, 7, '#cfe1fb') + cercle(500, 290, 160, VERT, 7, 'none').replace('fill="none"', 'fill="#8fe0c8" fill-opacity="0.45"') + `<path d="${(() => { const d = 220, a = (d * d + 180 ** 2 - 160 ** 2) / (2 * d), h = Math.sqrt(180 ** 2 - a * a), x = 280 + a; return `M${r(x)} ${r(290 - h)}A180 180 0 0 1 ${r(x)} ${r(290 + h)}A160 160 0 0 1 ${r(x)} ${r(290 - h)}Z`; })()}" fill="#ffc39f" stroke="${ROUGE}" stroke-width="6"/>` + point(280, 290, encre) + point(500, 290, encre) + textes([[225, 305, 'A'], [555, 305, 'B']], { taille: 50 }) + texte(400, 555, 'près de A et près de B', { c: ROUGE, taille: 46 })]);
}
{
  const A = [230, 330], Bq = [570, 330], M = [400, 330], P = [400, 130];
  const base = seg(A, Bq, encre, 7) + ligne(400, 70, 400, 470, ROUGE, 7);
  geo.push(['mediatrice', base + egal(A, M) + egal(M, Bq) + droit(M, [1, 0], [0, -1]) + point(...A, encre) + point(...Bq, encre) + textes([[195, 345, 'A'], [605, 345, 'B']], { taille: 52 }) + texte(400, 550, 'au milieu, à angle droit', { c: ROUGE, taille: 48 })]);
  geo.push(['meme-distance', base + seg(P, A, BLEU, 6) + seg(P, Bq, BLEU, 6) + egal(P, A, 1, BLEU) + egal(P, Bq, 1, BLEU) + point(...A, encre) + point(...Bq, encre) + point(...P, ROUGE, 15) + textes([[195, 345, 'A'], [605, 345, 'B'], [445, 125, 'P']], { taille: 52 }) + texte(400, 550, 'PA = PB', { c: BLEU, taille: 62 })]);
  const R = 230, an = (Math.acos(170 / R) * 180) / Math.PI, h = Math.sqrt(R * R - 170 * 170), y0 = 300, A2 = [230, y0], B2 = [570, y0];
  geo.push(['construire-au-compas', seg(A2, B2, encre, 7) + arc(A2, R, -an - 14, -an + 14) + arc(A2, R, an - 14, an + 14) + arc(B2, R, 180 - an - 14, 180 - an + 14) + arc(B2, R, 180 + an - 14, 180 + an + 14) + ligne(400, 60, 400, 530, ROUGE, 6) + point(400, y0 - h, VERT) + point(400, y0 + h, VERT) + point(...A2, encre) + point(...B2, encre) + textes([[195, 315, 'A'], [605, 315, 'B']], { taille: 52 }) + texte(640, 130, 'même écart', { c: VERT, taille: 38 })]);
  const T = [[150, 440], [600, 470], [440, 90]], [a, b, c] = T;
  const D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q2 = (p) => p[0] ** 2 + p[1] ** 2;
  const O = [(q2(a) * (b[1] - c[1]) + q2(b) * (c[1] - a[1]) + q2(c) * (a[1] - b[1])) / D, (q2(a) * (c[0] - b[0]) + q2(b) * (a[0] - c[0]) + q2(c) * (b[0] - a[0])) / D];
  const Rc = Math.hypot(O[0] - a[0], O[1] - a[1]);
  const med = (p, q, n) => { const m = mil(p, q), u = unit(m, O); return ligne(m[0] - u[0] * 45, m[1] - u[1] * 45, O[0] + u[0] * 70, O[1] + u[1] * 70, ROUGE, 5) + droit(m, u, unit(m, q), 24) + egal(p, m, n, gris) + egal(m, q, n, gris); };
  const tr = (s) => `<g transform="translate(${r(400 - O[0])} ${r(292 - O[1])})">${s}</g>`;
  geo.push(['trois-mediatrices', tr(poly(T, ciel, encre, 7) + med(a, b, 1) + med(b, c, 2) + med(c, a, 3) + point(...O, ROUGE, 16)) + textes([[a[0] + 365 - O[0], a[1] + 300 - O[1], 'A'], [b[0] + 435 - O[0], b[1] + 300 - O[1], 'B'], [c[0] + 440 - O[0], c[1] + 292 - O[1], 'C'], [445, 335, 'O']], { taille: 44 }) + texte(400, 575, 'un seul point commun', { c: ROUGE, taille: 46 })]);
  geo.push(['cercle-circonscrit', tr(cercle(...O, Rc, VERT, 7) + poly(T, ciel, encre, 7) + T.map((p) => seg(O, p, BLEU, 5, '12 10')).join('') + point(...O, ROUGE, 16) + T.map((p) => point(...p, encre)).join('')) + texte(400, 590, 'OA = OB = OC', { c: BLEU, taille: 44 }) + textes([[a[0] + 400 - O[0] - 40, a[1] + 292 - O[1] + 25, 'A'], [b[0] + 400 - O[0] + 38, b[1] + 292 - O[1] + 25, 'B'], [c[0] + 400 - O[0] + 45, c[1] + 292 - O[1] - 5, 'C'], [445, 285, 'O']], { taille: 44 })]);
}
{
  const X = [400, 60], Y = [400, 480], forme = [[380, 120], [250, 90], [150, 190], [230, 260], [170, 360], [270, 420], [380, 330]].map(([x, y]) => [x + 20, y]);
  const mir = (l, a = X, b = Y) => l.map((p) => sym(p, a, b).s);
  geo.push(['symetrie-axiale', poly(forme, '#9fc3f7', BLEU) + poly(mir(forme), '#ffc39f', ROUGE) + ligne(400, 60, 400, 480, encre, 7, '16 12') + texte(400, 560, 'le pli est l’axe', { taille: 50 })]);
  const a = [250, 520], b = [520, 60], M = [220, 200], { h, s } = sym(M, a, b), u = unit(M, s), v = unit(a, b);
  geo.push(['symetrique-d-un-point', seg(a, b, encre, 7) + seg(M, s, ROUGE, 6) + egal(M, h) + egal(h, s) + droit(h, u, v) + point(...M, BLEU, 15) + point(...s, ROUGE, 15) + textes([nom(M, 'M', -30, -20), nom(s, 'M’', 52, 40), nom(b, 'd', 40, 25)], { taille: 52 }) + texte(600, 540, 'même distance', { c: ROUGE, taille: 42 })]);
  const N = [a[0] + 0.62 * (b[0] - a[0]), a[1] + 0.62 * (b[1] - a[1])];
  geo.push(['point-sur-l-axe', seg(a, b, encre, 7) + point(...N, VERT, 17) + texte(N[0] + 45, N[1] + 30, 'N', { c: VERT, taille: 54 }) + texte(400, 575, 'N ne bouge pas', { c: VERT, taille: 50 })]);
  geo.push(['construire-un-symetrique', textes([[200, 80, '1. équerre'], [600, 80, '2. compas']], { c: BLEU, taille: 44 }) + ligne(200, 130, 200, 460, encre, 6) + ligne(70, 290, 370, 290, ROUGE, 5, '12 10') + droit([200, 290], [-1, 0], [0, -1]) + point(80, 290, BLEU, 14) + ligne(600, 130, 600, 460, encre, 6) + ligne(480, 290, 720, 290, ROUGE, 6) + egal([480, 290], [600, 290]) + egal([600, 290], [720, 290]) + arc([600, 290], 120, -22, 22) + point(480, 290, BLEU, 14) + point(720, 290, ROUGE, 14) + textes([[80, 345, 'M'], [475, 345, 'M'], [760, 345, 'M’']], { taille: 44 })]);
  const t = [[330, 130], [120, 190], [270, 390]], t2 = mir(t), dr = (l, c, f) => poly(l, f, c, 6);
  geo.push(['longueurs-et-angles', dr(t, BLEU, '#9fc3f7') + dr(t2, ROUGE, '#ffc39f') + ligne(400, 60, 400, 450, encre, 7, '16 12') + [[t, 0], [t2, 0]].map(([l]) => egal(l[0], l[1], 1, encre) + egal(l[1], l[2], 2, encre) + egal(l[2], l[0], 3, encre)).join('') + texte(400, 520, 'mêmes longueurs, mêmes angles', { c: VERT, taille: 46 })]);
  const car = (x) => cadre(x, 130, 200, 200, ciel, encre, 0, 6);
  geo.push(['axes-de-symetrie', car(80) + ligne(180, 100, 180, 360, ROUGE, 5, '12 10') + ligne(50, 230, 310, 230, ROUGE, 5, '12 10') + ligne(55, 105, 305, 355, ROUGE, 5, '12 10') + ligne(305, 105, 55, 355, ROUGE, 5, '12 10') + cadre(430, 150, 300, 160, menthe, encre, 0, 6) + ligne(580, 110, 580, 350, ROUGE, 5, '12 10') + ligne(400, 230, 760, 230, ROUGE, 5, '12 10') + textes([[180, 450, 'carré'], [580, 450, 'rectangle']], { taille: 44 }) + textes([[180, 520, '4 axes'], [580, 520, '2 axes']], { c: ROUGE, taille: 48 })]);
}

// ---------------------------------------------------------------- Solides et volumes
const sol = [];
const H1 = [[3, 1, 1], [1, 1, 0]];
{
  const pave = (x, y, l, h, p) => poly([[x, y], [x + l, y], [x + l, y + h], [x, y + h]], '#9fc3f7') + poly([[x, y], [x + p, y - p * 0.6], [x + l + p, y - p * 0.6], [x + l, y]], '#e4efff') + poly([[x + l, y], [x + l + p, y - p * 0.6], [x + l + p, y + h - p * 0.6], [x + l, y + h]], '#6fa3ea');
  const cyl = `<path d="M600 120V240A60 22 0 0 0 720 240V120" fill="#ffc39f" stroke="${encre}" stroke-width="5"/><ellipse cx="660" cy="120" rx="60" ry="22" fill="#ffe8d9" stroke="${encre}" stroke-width="5"/>`;
  const pyr = poly([[160, 330], [80, 500], [190, 520]], '#8fe0c8') + poly([[160, 330], [190, 520], [260, 470]], '#4fbf9f');
  const cone = `<path d="M400 330L330 490A70 24 0 0 0 470 490Z" fill="#d9c0ee" stroke="${encre}" stroke-width="5" stroke-linejoin="round"/>`;
  const pri = poly([[590, 510], [645, 390], [700, 510]], '#ffd27a') + poly([[645, 390], [705, 355], [760, 475], [700, 510]], '#ffe6b3');
  sol.push(['reconnaitre-les-solides', pave(40, 130, 100, 100, 50) + pave(235, 155, 130, 75, 45) + `<g transform="translate(-150 0)">${cyl}</g>` + `<circle cx="690" cy="180" r="62" fill="#ffd27a" stroke="${encre}" stroke-width="5"/><path d="M628 180A62 20 0 0 0 752 180" fill="none" stroke="${encre}" stroke-width="4"/>` + pyr + cone + pri + textes([[110, 300, 'cube'], [310, 300, 'pavé'], [510, 300, 'cylindre'], [690, 300, 'boule'], [165, 565, 'pyramide'], [400, 565, 'cône'], [665, 565, 'prisme droit']], { taille: 36 })]);
}
const HG = (couleur) => cubes(330, 290, 90, H1, couleur);
sol.push(['cubes-caches', HG() + textes([[610, 150, 'on voit 6 cubes']], { taille: 40 }) + texte(610, 215, 'il y en a 7', { c: ROUGE, taille: 48 })]);
{
  const col = (z) => () => [ ['#d7f6ec', '#8fe0c8', '#4fbf9f'], ['#e4efff', '#9fc3f7', '#6fa3ea'], ['#ffe8d9', '#ffc39f', '#f29a68'] ][z];
  sol.push(['compter-par-couches', cubes(270, 310, 78, H1, (x, y, z) => col(z)()) + textes([[590, 170, 'haut : 1']], { c: ROUGE, taille: 46 }) + texte(590, 255, 'milieu : 1', { c: BLEU, taille: 46 }) + texte(590, 340, 'bas : 5', { c: VERT, taille: 46 }) + texte(400, 545, '5 + 1 + 1 = 7 cubes', { taille: 56 })]);
  const f = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], d = [[0, 2], [1, 0], [1, 1], [1, 2]], t = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]];
  sol.push(['vue-de-face', cubes(230, 270, 72, H1, () => ['#eef1f5', '#ffc39f', '#dfe4ea']) + fleche(90, 510, 160, 440, ROUGE) + cases(500, 150, 80, f, '#ffc39f') + texte(620, 460, 'de face', { c: ROUGE, taille: 48 })]);
  sol.push(['trois-vues', cases(40, 170, 72, f, '#ffc39f') + cases(340, 170, 72, d, '#9fc3f7') + cases(560, 242, 72, t, '#8fe0c8') + textes([[148, 460, 'de face']], { c: ROUGE, taille: 42 }) + texte(412, 460, 'de droite', { c: BLEU, taille: 42 }) + texte(668, 460, 'de dessus', { c: VERT, taille: 42 })]);
  sol.push(['plan-avec-hauteurs', cases(70, 170, 95, [[0, 0, 3], [1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1]], '#8fe0c8') + cubes(560, 300, 66, H1) + texte(212, 430, 'vu de dessus', { c: VERT, taille: 40 }) + texte(400, 545, '3 + 1 + 1 + 1 + 1 = 7', { taille: 54 })]);
}
sol.push(['centimetre-cube', cubes(250, 260, 150, [[1]]) + textes([[250, 510, '1 cm de côté']], { taille: 44 }) + texte(590, 300, '1 cm³', { c: BLEU, taille: 90 })]);
sol.push(['compter-les-cubes', cubes(120, 250, 76, [[1, 1, 1, 1]], () => TV) + cubes(610, 250, 76, [[2, 1], [1, 0]], () => TO) + textes([[220, 535, '4 cm³'], [610, 535, '4 cm³']], { taille: 50 })]);
sol.push(['remplir-un-pave', cubes(370, 190, 70, [[2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2]], (x, y, z) => (z ? null : TV)) + texte(400, 505, '2 couches de 12 cubes', { taille: 46 }) + texte(400, 575, '12 cm³ × 2 = 24 cm³', { c: VERT, taille: 52 })]);
sol.push(['completer-un-pave', cubes(230, 220, 74, [[2, 2, 2], [2, 1, 0]]) + textes([[600, 180, 'pavé : 12 cubes'], [600, 250, 'présents : 9']], { taille: 42 }) + texte(600, 330, 'manquants : 3', { c: ROUGE, taille: 44 }) + texte(400, 545, '12 − 9 = 3', { c: VERT, taille: 60 })]);
sol.push(['longueur-aire-volume', ligne(70, 330, 210, 330, ROUGE, 10) + cadre(320, 190, 140, 140, '#8fe0c8', encre, 0, 6) + cubes(655, 190, 100, [[1]]) + textes([[140, 445, '1 cm'], [390, 445, '1 cm²'], [655, 445, '1 cm³']], { taille: 54 }) + textes([[140, 520, 'longueur'], [390, 520, 'aire'], [655, 520, 'volume']], { c: BLEU, taille: 42 })]);

// ---------------------------------------------------------------- Enquêtes et probabilités
const don = [];
// Nombre de « pile » après n lancers simulés (Python, random.seed(2026), random() < 0,5).
const FREQ = [[10, 3], [100, 43], [1000, 495]];
don.push(['poser-une-question', cadre(60, 70, 680, 190, menthe, VERT, 18) + textes([[380, 145, 'Quel transport as-tu'], [350, 210, 'surtout utilisé ce matin ?']], { c: VERT, taille: 44 }) + vrai(675, 165) + cadre(60, 320, 680, 190, peche, ROUGE, 18) + texte(380, 435, 'Tu aimes le vélo, non ?', { c: ROUGE, taille: 46 }) + faux(675, 420)]);
const eff = [['à pied', 9], ['en bus', 8], ['à vélo', 5], ['en voiture', 3]];
don.push(['tableau', table(60, [['transport', 'élèves'], ...eff.map(([a, b]) => [a, String(b)]), ['total', '25']], [360, 240], { h: 80, taille: 44, fonds: { 5: menthe } })]);
{
  const y0 = 470, u = 38; let s = '';
  for (let v = 0; v <= 10; v += 2) s += ligne(120, y0 - v * u, 750, y0 - v * u, pale, 3);
  eff.forEach(([, n], i) => { s += cadre(155 + 150 * i, y0 - n * u, 95, n * u, ['#9fc3f7', '#8fe0c8', '#ffc39f', '#d9c0ee'][i], encre, 0, 5); });
  don.push(['diagramme-en-barres', s + ligne(120, y0, 750, y0, encre, 6) + ligne(120, 70, 120, y0, encre, 6) + textes([0, 2, 4, 6, 8, 10].map((v) => [90, y0 - v * u + 12, v]), { taille: 34 }) + textes(eff.map(([t], i) => [202 + 150 * i, 520, t.replace(/^(à|en) /, '')]), { taille: 36 }) + texte(130, 50, 'élèves', { taille: 34 })]);
}
const pl = [['jour', 'hauteur'], ['1', '2,0 cm'], ['4', '3,5 cm'], ['7', '6,1 cm'], ['10', '8,4 cm']];
don.push(['consigner-des-mesures', table(90, pl, [260, 340], { h: 86, taille: 46 })]);
don.push(['filtrer', table(60, [['camping', 'distance', 'plage'], ['Les Pins', '40 km', 'non'], ['La Dune', '30 km', 'oui'], ['Le Phare', '85 km', 'oui'], ['Le Lac', '50 km', 'non']], [240, 240, 200], { h: 84, taille: 42, fonds: { 2: menthe } }) + texte(400, 545, 'une plage, à moins de 60 km', { c: VERT, taille: 44 })]);
{
  const g = (x, bas, t, c) => { const f = (v) => 400 - ((v - bas) * 280) / (60 - bas); return ligne(x, 120, x, 400, encre, 5) + ligne(x, 400, x + 270, 400, encre, 5) + [[50, 0], [55, 1]].map(([v, i]) => cadre(x + 45 + 110 * i, f(v), 75, 400 - f(v), i ? '#ffc39f' : '#9fc3f7', encre, 0, 4)).join('') + textes([[x - 32, 410, bas], [x - 32, 132, 60]], { taille: 32 }) + textes([[x + 82, f(50) - 14, 50], [x + 192, f(55) - 14, 55]], { taille: 34 }) + textes([[x + 82, 445, 'A'], [x + 192, 445, 'B']], { taille: 34 }) + texte(x + 130, 525, t, { c, taille: 38 }); };
  don.push(['lire-l-axe', g(90, 0, 'part de 0', VERT) + g(480, 48, 'part de 48', ROUGE)]);
}
{
  const de = (x, y, n, f = blanc, k = 100) => cadre(x, y, k, k, f, encre, 16, 6) + ({ 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n]).map(([a, b]) => point(x + k * (0.25 + 0.25 * a), y + k * (0.25 + 0.25 * b), encre, k * 0.085)).join('');
  const six = (f) => [1, 2, 3, 4, 5, 6].map((n, i) => de(40 + 124 * i, 150, n, f(n))).join('');
  don.push(['resultats-possibles', six(() => blanc) + texte(400, 370, '6 résultats possibles', { taille: 54 }) + texte(400, 470, 'autant de chances chacun', { c: VERT, taille: 50 })]);
  don.push(['probabilite', six((n) => (n > 4 ? '#ffc39f' : blanc)) + texte(400, 340, 'plus grand que 4 : 2 sur 6', { taille: 46 }) + calcul(400, 460, [['2', '6'], '=', ['1', '3']], { c: ROUGE, taille: 72 })]);
}
{
  const D3 = droite(290, 0, 1, 4, [[0, '0'], [0.5, '0,5'], [1, '1']], { grand: 2, suite: false, x1: 110, x2: 690, taille: 48 });
  don.push(['entre-0-et-1', D3.s + [0, 0.5, 1].map((v, i) => point(D3.x(v), 290, [ROUGE, BLEU, VERT][i], 16)).join('') + texte(120, 220, 'impossible', { c: ROUGE, taille: 40 }) + texte(400, 150, 'une chance sur deux', { c: BLEU, taille: 40 }) + ligne(400, 175, 400, 260, BLEU, 4) + texte(690, 220, 'certain', { c: VERT, taille: 40 })]);
}
{
  const b = (n, y, x0) => Array.from({ length: n }, (_, i) => cercle(x0 + 85 * i, y, 34, encre, 5, i < 3 ? '#f29a68' : '#9fc3f7')).join('');
  don.push(['trois-ecritures', cadre(150, 60, 500, 110, '#f3f4f6', gris, 24, 5) + b(5, 115, 230) + texte(400, 245, '3 boules orange sur 5', { taille: 46 }) + calcul(400, 370, [['3', '5'], '=', '0,6', '=', '60 %'], { c: ROUGE, taille: 72 })]);
}
don.push(['repeter-l-experience', table(50, [['lancers', 'pile', 'fréquence'], ...FREQ.map(([n, p]) => [String(n).replace(/(\d)(?=\d{3}$)/, '$1 '), String(p).replace(/(\d)(?=\d{3}$)/, '$1 '), `${String(r((100 * p) / n)).replace('.', ',')} %`])], [220, 200, 260], { h: 82, taille: 44, fonds: { [FREQ.length]: menthe } }) + texte(400, 540, 'on se rapproche de 50 %', { c: VERT, taille: 44 })]);
don.push(['pas-de-memoire', [0, 1, 2, 3].map((i) => cercle(110 + 145 * i, 200, 56, encre, 6, '#ffd27a')).join('') + textes([0, 1, 2, 3].map((i) => [110 + 145 * i, 216, 'pile']), { taille: 40 }) + cercle(690, 200, 56, ROUGE, 6, blanc, '12 10') + texte(690, 222, '?', { c: ROUGE, taille: 64 }) + texte(400, 390, 'toujours 1 chance sur 2', { c: VERT, taille: 54 })]);
{
  // Ajoutées après les autres pour garder leurs numéros ; citées au premier chapitre.
  const X = (j) => 130 + (j - 1) * 66, Y = (v) => 470 - v * 38, P = [[1, 2], [4, 3.5], [7, 6.1], [10, 8.4]];
  let g = '';
  for (let v = 0; v <= 10; v += 2) g += ligne(X(1), Y(v), 750, Y(v), pale, 3);
  for (let j = 1; j <= 10; j++) g += ligne(X(j), Y(0), X(j), Y(0) + 10, encre, 4);
  don.push(['lire-une-courbe', g + ligne(X(1), Y(0), 750, Y(0)) + ligne(X(1), 70, X(1), Y(0)) + `<polyline points="${P.map(([j, v]) => `${r(X(j))},${r(Y(v))}`).join(' ')}" fill="none" stroke="${BLEU}" stroke-width="8" stroke-linejoin="round"/>` + fleche(X(7), Y(0) - 4, X(7), Y(6.1) + 16, ROUGE) + fleche(X(7) - 4, Y(6.1), X(1) + 6, Y(6.1), ROUGE) + P.map(([j, v]) => point(X(j), Y(v), BLEU)).join('') +
    textes([0, 2, 4, 6, 8, 10].map((v) => [95, Y(v) + 12, v]), { taille: 34 }) + textes([1, 4, 7, 10].map((j) => [X(j), 520, j]), { taille: 34 }) + texte(130, 48, 'hauteur (cm)', { taille: 34 }) + texte(420, 570, 'jour', { taille: 34 }) + texte(400, Y(6.1) - 18, 'environ 6 cm', { c: ROUGE, taille: 40 })]);
}
{
  const S = [['sport', 10, '#9fc3f7'], ['musique', 5, '#8fe0c8'], ['dessin', 5, '#ffc39f']], cx = 270, cy = 300, R = 215, pt = (t, k = R) => [cx + k * Math.sin(2 * Math.PI * t), cy - k * Math.cos(2 * Math.PI * t)];
  let t = 0, s = '';
  const noms = [], parts = [];
  for (const [nom, n, f] of S) {
    const a = t, b = (t += n / 20), m = pt((a + b) / 2, R * 0.64);
    s += `<path d="M${cx} ${cy}L${pt(a).map(r).join(' ')}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${pt(b).map(r).join(' ')}Z" fill="${f}" stroke="${encre}" stroke-width="6" stroke-linejoin="round"/>`;
    noms.push([m[0], m[1] - 8, nom]); parts.push([m[0], m[1] + 38, `${(100 * n) / 20} %`]);
  }
  don.push(['diagramme-circulaire', s + textes(noms, { taille: 38 }) + textes(parts, { taille: 38 }) + textes([[640, 220, 'disque entier :'], [640, 270, '20 élèves']], { taille: 38 }) + textes([[640, 370, 'sport :'], [640, 420, 'la moitié']], { c: BLEU, taille: 38 })]);
}

// ---------------------------------------------------------------- Suites d'instructions
const ins = [];
const bloc = (x, y, l, t, f = '#9fc3f7', h = 72, taille = 38) => cadre(x, y, l, h, f, encre, 14, 5) + texte(x + 24, y + h / 2 + 14, t, { ancre: 'start', taille });
const robot = (x, y, d, c = ROUGE, k = 1) => `<path transform="translate(${r(x)} ${r(y)}) rotate(${d}) scale(${k})" d="M26 0L-18 -20L-8 0L-18 20Z" fill="${c}" stroke="${encre}" stroke-width="4" stroke-linejoin="round"/>`;
/** Exécute un programme : A = avance, D = droite, G = gauche. Renvoie la liste des positions et la direction finale. */
const executer = (prog, x, y, d) => { const pts = [[x, y]]; for (const i of prog) { if (i === 'A') { const a = (d * Math.PI) / 180; x += Math.round(Math.cos(a)); y += Math.round(Math.sin(a)); pts.push([x, y]); } else d += i === 'D' ? 90 : -90; } return { pts, d }; };
const parcours = (ox, oy, k, nx, ny, prog, dep, dir) => {
  const { pts, d } = executer(prog, ...dep, dir), P = ([x, y]) => [ox + (x + 0.5) * k, oy + (y + 0.5) * k]; let s = cadre(ox, oy, nx * k, ny * k, blanc);
  for (let i = 0; i <= nx; i++) s += ligne(ox + i * k, oy, ox + i * k, oy + ny * k, pale, 3);
  for (let i = 0; i <= ny; i++) s += ligne(ox, oy + i * k, ox + nx * k, oy + i * k, pale, 3);
  s += `<polyline points="${pts.map((p) => P(p).map(r).join(',')).join(' ')}" fill="none" stroke="${BLEU}" stroke-width="8" stroke-linejoin="round"/>`;
  return s + robot(...P(pts[0]), dir, VERT) + (pts.length > 1 && String(pts.at(-1)) !== String(pts[0]) ? robot(...P(pts.at(-1)), d) : '');
};
ins.push(['instruction', bloc(200, 230, 400, 'avance de 1 case', '#9fc3f7', 110, 44) + texte(400, 440, 'une action à la fois', { c: VERT, taille: 52 })]);
ins.push(['sequence', bloc(50, 90, 330, '1. avance') + bloc(50, 180, 330, '2. avance') + bloc(50, 270, 330, '3. tourne à droite', '#ffc39f', 72, 34) + bloc(50, 360, 330, '4. avance') + parcours(450, 130, 95, 3, 3, 'AADA', [0, 0], 0) + textes([[590, 480, 'départ vert, arrivée rouge']], { taille: 28 })]);
ins.push(['entree-et-sortie', texte(110, 300, '5', { c: BLEU, taille: 80 }) + cadre(240, 170, 320, 220, '#f3f4f6', encre, 18, 6) + textes([[400, 260, 'ajoute 2'], [400, 340, 'multiplie par 4']], { taille: 40 }) + fleche(145, 275, 232, 275) + fleche(568, 275, 650, 275) + texte(705, 300, '28', { c: VERT, taille: 80 }) + texte(110, 390, 'entrée', { c: BLEU, taille: 42 }) + texte(700, 390, 'sortie', { c: VERT, taille: 42 })]);
ins.push(['executer-a-la-main', table(90, [['instruction', 'nombre'], ['choisis 5', '5'], ['ajoute 2', '7'], ['multiplie par 4', '28']], [400, 260], { h: 100, taille: 46, fonds: { 3: menthe } })]);
ins.push(['l-ordre-compte', cadre(50, 80, 330, 380, ciel, BLEU, 18) + cadre(420, 80, 330, 380, peche, ROUGE, 18) + textes([[215, 160, 'ajoute 2'], [215, 230, 'multiplie par 4'], [585, 160, 'multiplie par 4'], [585, 230, 'ajoute 2']], { taille: 38 }) + textes([[215, 330, '5 → 7 → 28']], { c: BLEU, taille: 46 }) + texte(585, 330, '5 → 20 → 22', { c: ROUGE, taille: 46 }) + texte(400, 545, 'deux résultats différents', { taille: 48 })]);
ins.push(['tourner', parcours(60, 110, 110, 3, 3, 'ADA', [0, 0], 0) + textes([[590, 180, 'tourne à droite :'], [590, 235, 'la droite du robot']], { taille: 38 }) + robot(520, 340, 0, VERT, 1.6) + fleche(575, 340, 625, 340) + robot(680, 340, 90, ROUGE, 1.6)]);
ins.push(['chemin', parcours(60, 90, 100, 4, 4, 'AADAAGA', [0, 0], 0) + textes([[640, 140, 'avance de 2'], [640, 210, 'tourne à droite'], [640, 280, 'avance de 2'], [640, 350, 'tourne à gauche'], [640, 420, 'avance de 1']], { taille: 36 })]);
ins.push(['repeter', cadre(40, 110, 350, 300, '#ffe6b3', encre, 18, 5) + texte(65, 165, 'répète 4 fois', { ancre: 'start', taille: 42 }) + bloc(75, 195, 295, 'avance de 3', '#9fc3f7', 80, 34) + bloc(75, 295, 295, 'tourne à droite', '#ffc39f', 80, 34) + parcours(440, 90, 80, 4, 4, 'AAADAAADAAADAAAD', [0, 0], 0) + texte(400, 530, 'il avance de 3 à chaque côté', { c: VERT, taille: 50 })]);
ins.push(['motif-a-repeter', cadre(30, 70, 340, 460, '#ffe6b3', encre, 18, 5) + texte(55, 122, 'répète 3 fois', { ancre: 'start', taille: 40 }) + ['avance de 1', 'tourne à droite', 'avance de 1', 'tourne à gauche'].map((t, i) => bloc(60, 145 + 92 * i, 290, t, i % 2 ? '#ffc39f' : '#9fc3f7', 78, 33)).join('') + parcours(410, 110, 90, 4, 4, 'ADAGADAGADAG', [0, 0], 0)]);
ins.push(['trouver-l-erreur', parcours(65, 115, 75, 4, 5, 'AADAA', [0, 2], 0) + parcours(435, 115, 75, 4, 5, 'AAGAA', [0, 2], 0).replaceAll(BLEU, ROUGE) + textes([[215, 85, 'voulu']], { c: BLEU, taille: 44 }) + texte(585, 85, 'obtenu', { c: ROUGE, taille: 44 }) + textes([[400, 535, 'avance de 2, tourne à gauche,'], [400, 580, 'avance de 2']], { c: ROUGE, taille: 38 })]);

const lecons = {
  'contenu/6e/mathematiques/nombres-decimaux': dec,
  'contenu/6e/mathematiques/calculer-avec-des-decimaux': ope,
  'contenu/6e/mathematiques/fractions': fra,
  'contenu/6e/mathematiques/pourcentages': pct,
  'contenu/6e/mathematiques/schemas-et-motifs': alg,
  'contenu/6e/mathematiques/perimetres-aires-et-durees': per,
  'contenu/6e/mathematiques/cercle-mediatrice-et-symetrie': geo,
  'contenu/6e/mathematiques/solides-et-volumes': sol,
  'contenu/6e/mathematiques/enquetes-et-probabilites': don,
  'contenu/6e/mathematiques/suites-d-instructions': ins,
};
for (const [dossier, figures] of Object.entries(lecons)) {
  fs.mkdirSync(path.join(dossier, 'schemas'), { recursive: true });
  figures.forEach(([nom, corps], i) => {
    fs.writeFileSync(
      path.join(dossier, 'schemas', `${String(i + 1).padStart(2, '0')}-${nom}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" font-family="Arial, Helvetica, sans-serif">\n<rect width="800" height="600" fill="#ffffff"/>\n${corps.replace(/></g, '>\n<')}\n</svg>\n`,
    );
  });
  console.log(`${dossier} : ${figures.length} figures`);
}
