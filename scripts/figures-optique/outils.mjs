// Outils communs aux figures d'optique et d'image numérique du collège et du lycée.
// Chaque leçon a son script : node scripts/figures-optique/<leçon>.mjs écrit <leçon>/schemas/NN-mot.svg,
// puis node scripts/svg-en-webp.mjs <dossier de la leçon> contrôle et convertit.
import fs from 'node:fs';
import path from 'node:path';

// Un rôle, une couleur, la même dans toutes les leçons.
export const encre = '#142d47', gris = '#66758a', pale = '#c3ccd8', fond = '#f1f5fb';
export const LUM = '#d97a00', SOLEIL = '#f7b914', jaune = '#fff0c2'; // lumière, source, zone éclairée
export const OBJ = '#1952ad', IMG = '#ad3a14', LENT = '#006b61', ANGLE = '#6b2f91'; // objet, image, lentille ou milieu, angle
export const ciel = '#e4efff', peche = '#ffe8d9', menthe = '#d7f6ec', lilas = '#eadcf5', ombre = '#3b4656', nuit = '#16233a';

export const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
export const r = (n) => Math.round(n * 100) / 100;

export const texte = (x, y, t, { c = encre, taille = 38, ancre = 'middle', gras = 700 } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${taille}" fill="${c}" text-anchor="${ancre}" font-weight="${gras}">${t}</text>`;
export const ligne = (x1, y1, x2, y2, c = encre, ep = 6, tirets = '') =>
  `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
export const cadre = (x, y, l, h, f, bord = 'none', rx = 16, ep = 4) =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="${rx}" fill="${f}" stroke="${bord}" stroke-width="${ep}"/>`;
export const disque = (x, y, ra, f, bord = 'none', ep = 4) =>
  `<circle cx="${r(x)}" cy="${r(y)}" r="${r(ra)}" fill="${f}" stroke="${bord}" stroke-width="${ep}"/>`;
export const poly = (pts, f, bord = 'none', ep = 4) =>
  `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${bord}" stroke-width="${ep}" stroke-linejoin="round"/>`;
export const courbe = (pts, c = encre, ep = 6) =>
  `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${ep}" stroke-linejoin="round" stroke-linecap="round"/>`;
const pointe = (x, y, a, c, t = 1) =>
  `<path transform="translate(${r(x)} ${r(y)}) rotate(${r(deg(a))}) scale(${t})" d="M0 0L-28 -15V15Z" fill="${c}"/>`;
/** Flèche dont la pointe touche (x2, y2). */
export function fleche(x1, y1, x2, y2, c = encre, ep = 7) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return ligne(x1, y1, x2 - 18 * Math.cos(a), y2 - 18 * Math.sin(a), c, ep) + pointe(x2, y2, a, c);
}
/** Rayon de lumière : trait plein, sens indiqué par une pointe placée à la fraction `ou` du trajet. */
export function rayon(x1, y1, x2, y2, { c = LUM, ep = 6, ou = 0.55, tirets = '' } = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return ligne(x1, y1, x2, y2, c, ep, tirets) + pointe(x1 + (x2 - x1) * ou, y1 + (y2 - y1) * ou, a, c, 0.95);
}
/** Secteur d'angle, de `de` à `a` degrés dans le sens inverse des aiguilles (0 = vers la droite). */
export function secteur(x, y, de, a, ra = 70, c = ANGLE, f = lilas) {
  const p = (d) => `${r(x + ra * Math.cos(rad(d)))} ${r(y - ra * Math.sin(rad(d)))}`;
  return `<path d="M${r(x)} ${r(y)}L${p(de)}A${ra} ${ra} 0 ${a - de > 180 ? 1 : 0} 0 ${p(a)}Z" fill="${f}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
}
export const etiquette = (x, y, l, t, c, f, taille = 40) => cadre(x - l / 2, y - 40, l, 76, f, c) + texte(x, y + 13, t, { c, taille });

/** Soleil, avec rayons courts autour. */
export const soleil = (x, y, ra, n = 12) =>
  Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return ligne(x + (ra + 12) * Math.cos(a), y + (ra + 12) * Math.sin(a), x + (ra + 32) * Math.cos(a), y + (ra + 32) * Math.sin(a), SOLEIL, 8);
  }).join('') + disque(x, y, ra, SOLEIL);
/** Ampoule allumée, culot vers le bas ; (x, y) est le centre du verre. */
export const ampoule = (x, y, ra = 40, f = SOLEIL) =>
  cadre(x - ra * 0.42, y + ra * 0.75, ra * 0.84, ra * 0.75, gris, 'none', 6) + disque(x, y, ra, f, encre, 4);
/** Lampe de poche tournée vers la droite ; (x, y) est le milieu de la vitre. */
export const torche = (x, y, e = 1) =>
  `<g transform="translate(${r(x)} ${r(y)}) scale(${e})"><path d="M-150 -22H-55L-10 -45V45L-55 22H-150Z" fill="${encre}"/><rect x="-10" y="-45" width="12" height="90" rx="5" fill="${SOLEIL}"/><rect x="-115" y="-30" width="30" height="10" rx="4" fill="${gris}"/></g>`;
/** Œil vu de côté ; regarde vers la gauche (sens = -1) ou vers la droite (sens = 1). (x, y) est la pupille. */
export const oeil = (x, y, sens = -1, e = 1) =>
  `<g transform="translate(${r(x)} ${r(y)}) scale(${-sens * e} ${e})"><path d="M8 -36Q-14 0 8 36L78 0Z" fill="#fff"/><ellipse cx="4" cy="0" rx="9" ry="21" fill="#1952ad"/><ellipse cx="1" cy="0" rx="5" ry="11" fill="${encre}"/><path d="M8 -36Q-14 0 8 36" fill="none" stroke="${encre}" stroke-width="4"/><path d="M-4 -46L82 0L-4 46" fill="none" stroke="${encre}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
/** Flèche-objet ou flèche-image verticale, du pied (y1) à la tête (y2). */
export const objet = (x, y1, y2, c = OBJ, ep = 10) => {
  const s = y2 < y1 ? -1 : 1, t = Math.min(30, Math.abs(y2 - y1) * 0.5);
  return ligne(x, y1, x, y2 - s * t * 0.7, c, ep) + poly([[x, y2], [x - t * 0.6, y2 - s * t], [x + t * 0.6, y2 - s * t]], c);
};
/** Lentille mince convergente : trait à deux pointes ; (x, y) est le centre optique, h la demi-hauteur. */
export const lentille = (x, y, h, c = LENT) => fleche(x, y, x, y - h, c, 8) + fleche(x, y, x, y + h, c, 8);
export const arbre = (x, sol, h) =>
  cadre(x - h * 0.05, sol - h * 0.45, h * 0.1, h * 0.45, '#8a6a4c', 'none', 2) +
  `<ellipse cx="${r(x)}" cy="${r(sol - h * 0.65)}" rx="${r(h * 0.27)}" ry="${r(h * 0.35)}" fill="#5fa463"/>`;
/** Grille de pixels : `valeurs` est un tableau de lignes ; `couleur(v)` rend un remplissage. */
export const grille = (x, y, cote, valeurs, couleur, bord = '#9aa7b8') =>
  valeurs.map((l, j) => l.map((v, i) => `<rect x="${r(x + i * cote)}" y="${r(y + j * cote)}" width="${cote}" height="${cote}" fill="${couleur(v, i, j)}" stroke="${bord}" stroke-width="2"/>`).join('')).join('');
export const nb = (v) => String(v).replace('.', ',');

/** Écrit les figures ({ 'NN-mot': contenu }) dans <leçon>/schemas/ et retire les SVG qui n'existent plus. */
export function ecrire(lecon, figures) {
  const dossier = path.resolve(import.meta.dirname, '../../contenu', lecon, 'schemas');
  fs.mkdirSync(dossier, { recursive: true });
  for (const f of fs.readdirSync(dossier)) if (f.endsWith('.svg') && !(f.slice(0, -4) in figures)) fs.unlinkSync(path.join(dossier, f));
  for (const [nom, contenu] of Object.entries(figures))
    fs.writeFileSync(path.join(dossier, `${nom}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" font-family="Arial, Helvetica, sans-serif"><rect width="800" height="600" fill="#fff"/>${contenu}</svg>\n`);
  console.log(`${Object.keys(figures).length} figures : contenu/${lecon}/schemas`);
}
