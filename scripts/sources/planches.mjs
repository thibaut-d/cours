// Planches de vignettes : grille 5 × 4 numérotée, pour trier les images en les regardant.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const COLONNES = 5;
const LARGEUR_CASE = 300;
const HAUTEUR_CASE = 270;

const echapper = (texte) =>
  texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function tronquer(nom, max = 34) {
  if (nom.length <= max) return nom;
  const debut = Math.ceil((max - 1) * 0.65);
  return `${nom.slice(0, debut)}…${nom.slice(nom.length - (max - 1 - debut))}`;
}

function construireHtml(cases, parPlanche) {
  const lignes = Math.ceil(parPlanche / COLONNES);
  const html = cases
    .map(
      (c) => `<figure><div class="vignette"><img src="${echapper(c.url)}" alt=""></div><b>${c.numero}</b><figcaption>${echapper(tronquer(c.nom))}</figcaption></figure>`,
    )
    .join('\n');
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><style>
body{margin:0;background:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(${COLONNES},${LARGEUR_CASE}px);grid-auto-rows:${HAUTEUR_CASE}px;width:${COLONNES * LARGEUR_CASE}px;height:${lignes * HAUTEUR_CASE}px}
figure{margin:0;position:relative;border:1px solid #bbb;box-sizing:border-box;padding:4px;background:#f4f4f4}
.vignette{height:225px;display:flex;align-items:center;justify-content:center;background:#e4e4e4;overflow:hidden}
.vignette img{max-width:100%;max-height:100%;object-fit:contain}
b{position:absolute;top:6px;left:6px;min-width:44px;padding:0 8px;background:#000c;color:#fff;font-size:34px;line-height:46px;text-align:center;border-radius:6px}
figcaption{margin-top:6px;text-align:center;color:#222;white-space:nowrap;overflow:hidden}
</style><body>${html}</body></html>`;
}

/** Une planche = une page HTML capturée en PNG + un JSON qui relie chaque numéro à son empreinte. */
export async function fabriquerPlanches({ entrees, parPlanche = 20, dossier, prefixe }) {
  await fs.mkdir(dossier, { recursive: true });
  const planches = [];
  const navigateur = await chromium.launch();
  try {
    const lignes = Math.ceil(parPlanche / COLONNES);
    const page = await navigateur.newPage({
      viewport: { width: COLONNES * LARGEUR_CASE, height: lignes * HAUTEUR_CASE },
      deviceScaleFactor: 1,
    });
    for (let debut = 0, indice = 1; debut < entrees.length; debut += parPlanche, indice++) {
      const groupe = entrees.slice(debut, debut + parPlanche);
      const base = path.resolve(dossier, `${prefixe}-${String(indice).padStart(3, '0')}`);
      const cases = groupe.map((e, i) => ({ numero: i + 1, sha256: e.sha256, nom: e.nom }));
      const html = construireHtml(
        groupe.map((e, i) => ({ numero: i + 1, nom: e.nom, url: pathToFileURL(e.chemin).href })),
        parPlanche,
      );
      await fs.writeFile(`${base}.html`, html);
      await page.goto(pathToFileURL(`${base}.html`).href);
      // Attend le chargement de chaque image ; une image en échec laisse sa case vide (numéro et nom restent).
      await page.evaluate(() =>
        Promise.all(
          [...document.images].map((img) =>
            img.complete
              ? undefined
              : new Promise((fini) => {
                  img.addEventListener('load', fini, { once: true });
                  img.addEventListener('error', fini, { once: true });
                }),
          ),
        ),
      );
      await page.screenshot({ path: `${base}.png`, fullPage: true });
      await fs.writeFile(`${base}.json`, `${JSON.stringify({ cases }, null, 2)}\n`);
      await fs.rm(`${base}.html`);
      planches.push({ fichier: `${base}.png`.replaceAll('\\', '/'), cases });
    }
  } finally {
    await navigateur.close();
  }
  return planches;
}

/** Entrées à montrer : ni référence, ni illisible, ni doublon exact (son original est montré). */
export function choisirEntrees(manifeste, routage, { cours = null, sansCours = false }) {
  return manifeste.entrees.filter((e) => {
    if (e.doublonDe || e.origine === 'reference' || e.lisible === false) return false;
    const c = routage[e.sha256]?.cours ?? null;
    return sansCours ? c === null : c === cours;
  });
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      manifeste: { type: 'string' },
      routage: { type: 'string' },
      cours: { type: 'string' },
      'sans-cours': { type: 'boolean', default: false },
      dossier: { type: 'string' },
    },
  });
  for (const cle of ['manifeste', 'routage', 'dossier']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  if (Boolean(values.cours) === values['sans-cours']) throw new Error('Choisir exactement une option : --cours <slug> ou --sans-cours');
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const routage = JSON.parse(await fs.readFile(values.routage, 'utf8'));
  const entrees = choisirEntrees(manifeste, routage, { cours: values.cours, sansCours: values['sans-cours'] });
  const prefixe = values['sans-cours'] ? 'sans-cours' : values.cours;
  const planches = await fabriquerPlanches({ entrees, parPlanche: 20, dossier: values.dossier, prefixe });
  console.log(`${entrees.length} images en ${planches.length} planches dans ${values.dossier}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
