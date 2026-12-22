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

const lecons = {
  'contenu/6e/mathematiques/nombres-decimaux': dec,
  'contenu/6e/mathematiques/calculer-avec-des-decimaux': ope,
  'contenu/6e/mathematiques/fractions': fra,
  'contenu/6e/mathematiques/pourcentages': pct,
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
