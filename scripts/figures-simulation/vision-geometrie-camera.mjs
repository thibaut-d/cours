import { encre, bleu, vert, gris, T, Lg, Pt } from './outils.mjs';

// Un seul schéma de cette leçon vient d’ici ; les autres sont dessinés à la main dans son dossier `schemas/`.
export const matiere = 'data-sciences';
const S = { a: 'start' };
const [x0, y0, xi, xp] = [70, 450, 250, 640], y = (x) => y0 - (x - x0) * 0.52;
export default {
  '27-triangles-stenope': T(400, 52, 'same slope, two triangles', { s: 42 }) + Lg(x0, y0, 760, y0, gris, 4) + Lg(xi, 490, xi, 170, bleu, 5, '14 14') +
    Lg(x0, y0, xp, y(xp), encre, 6) + Lg(xi, y0, xi, y(xi), bleu, 10) + Lg(xp, y0, xp, y(xp), vert, 8) + Pt(x0, y0, encre, 14) + Pt(xi, y(xi), bleu, 14) + Pt(xp, y(xp), vert, 14) +
    T(x0, y0 + 52, 'O', { s: 40 }) + T(xi, 536, 'f = 4 mm', { c: bleu, s: 38 }) + T(xp - 20, y0 + 52, 'Z = 1000 mm', { c: vert, s: 38 }) + T(xi + 22, y0 - 22, '0.8 mm', { ...S, c: bleu, s: 38 }) + T(xp + 18, 330, '200', { ...S, c: vert, s: 38 }) + T(xp + 18, 372, 'mm', { ...S, c: vert, s: 38 }) +
    T(xi, 148, 'image plane', { c: bleu, s: 36 }) + T(400, 588, 'not to scale', { c: gris, s: 32 }),
};
