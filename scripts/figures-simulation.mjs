// Schémas du parcours « Simulation et calcul scientifique ». Les courbes viennent des mêmes calculs que les simulateurs.
//   node scripts/figures-simulation.mjs [leçon…]     (Node 24 : lit directement le TypeScript)
// lit scripts/figures-simulation/<leçon>.mjs, contrôle les textes dans un navigateur (hors du cadre, superposés), puis
// écrit <leçon>/schemas/NN-mot.svg. Convertir ensuite avec node scripts/svg-en-webp.mjs <dossier de la leçon>.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const dossierFigures = path.join(import.meta.dirname, 'figures-simulation');
const demandees = process.argv.slice(2);
const lecons = demandees.length ? demandees : fs.readdirSync(dossierFigures).map((n) => n.replace(/\.mjs$/, '')).filter((n) => n !== 'outils');
const navigateur = await chromium.launch();
const page = await navigateur.newPage();
let defauts = 0;

/** Textes qui sortent du cadre ou se recouvrent. Un trait qui passe sur un texte n’est pas vu : regarder l’image. */
const controler = () => {
  const marge = 6;
  const textes = [...document.querySelectorAll('text')].map((t) => {
    const b = t.getBoundingClientRect();
    const h = b.height * 0.62; // hauteur réelle des lettres, sans l’interligne
    return { t: t.textContent, g: b.left, d: b.right, h: b.top + (b.height - h) / 2, b: b.bottom - (b.height - h) / 2 };
  });
  const sortie = textes.filter((a) => a.g < marge || a.d > 800 - marge || a.h < marge || a.b > 600 - marge).map((a) => `hors du cadre : « ${a.t} »`);
  textes.forEach((a, i) => textes.slice(i + 1).forEach((b) => {
    if (a.g < b.d && b.g < a.d && a.h < b.b && b.h < a.b) sortie.push(`superposés : « ${a.t} » et « ${b.t} »`);
  }));
  return sortie;
};

for (const lecon of lecons) {
  // Une leçon d’une autre matière indique où elle se trouve (`export const matiere`).
  const { default: figures, matiere = 'simulation' } = await import(`./figures-simulation/${lecon}.mjs`);
  const dossier = path.join('contenu/superieur', matiere, lecon, 'schemas');
  fs.mkdirSync(dossier, { recursive: true });
  for (const [nom, corps] of Object.entries(figures)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" font-family="Segoe UI, Arial, sans-serif"><rect width="800" height="600" fill="#ffffff"/>${corps}</svg>\n`;
    if (/NaN|undefined|Infinity/.test(svg)) { console.error(`${lecon}/${nom} : valeur non numérique`); defauts++; }
    await page.setContent(`<style>body{margin:0}svg{display:block;width:800px;height:600px}</style>${svg}`);
    for (const d of await page.evaluate(controler)) { console.error(`${lecon}/${nom} : ${d}`); defauts++; }
    fs.writeFileSync(path.join(dossier, `${nom}.svg`), svg);
  }
  console.log(`${lecon} : ${Object.keys(figures).length} schémas`);
}
await navigateur.close();
process.exit(defauts ? 1 : 0);
