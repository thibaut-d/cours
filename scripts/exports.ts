// Production des exports à la publication (`pnpm exports`, après `pnpm build`) : pour chaque diaporama
// présent dans dist/, le PDF (impression de la page par Chromium) et le PowerPoint (pptxgenjs), écrits dans
// le dossier de la fiche. Un débordement de diapositive n'est qu'un avertissement ; le code de sortie est non
// nul si une production plante ou si la mise en page imprimée est fausse (diapositive décalée, document plus
// large qu'une page : tout le PDF serait réduit). À lancer depuis la racine du dépôt (pictogrammes dans public/).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, relative, sep } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import sharp from 'sharp';
import { parse } from 'yaml';
import { ecrirePptx } from '../src/exports/images-node';
import { compterPagesPdf, controlerMiseEnPage, exportsAProduire, type Production } from '../src/exports/fichiers';
import { leconSchema } from '../src/lecon/schema';
import { grouperVersions, type Version } from '../src/lecon/versions';
import { typographierLecon } from '../src/lib/typographie';

const racine = process.env['CONTENU_DIR'] ?? 'contenu';
const DIST = 'dist';
const BASE = '/cours/'; // base du site (astro.config.mjs)
const PARALLELE = 4;

function trouverLecons(dossier: string): string[] {
  const trouves: string[] = [];
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) trouves.push(...trouverLecons(chemin));
    else if (/^lecon(\.[a-z-]+)?\.yaml$/.test(e.name)) trouves.push(chemin);
  }
  return trouves.sort();
}

/**
 * Les versions comme les voit le site : schéma puis typographie française. L'identifiant suit le chemin du
 * fichier (dossier + `lecon`, `lecon.fr`…) ; la langue vient du contenu, le regroupement du dossier.
 */
function chargerVersions(): Version[] {
  return trouverLecons(racine).map((fichier) => ({
    id: relative(racine, fichier).split(sep).join('/').replace(/\.yaml$/, ''),
    data: typographierLecon(leconSchema.parse(parse(readFileSync(fichier, 'utf8')))),
  }));
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

// Chromium recopie une image JPEG telle quelle dans le PDF, mais décompresse une image WebP et la stocke
// sans perte (≈ 900 Ko pour 800 × 600) : servies en JPEG au seul navigateur qui imprime, les images
// divisent la taille des PDF sans toucher au site publié.
const QUALITE_JPEG = 85;
const jpegs = new Map<string, Promise<Buffer>>();

function enJpeg(fichier: string): Promise<Buffer> {
  let jpeg = jpegs.get(fichier);
  if (!jpeg) {
    jpeg = sharp(fichier).flatten({ background: '#ffffff' }).jpeg({ quality: QUALITE_JPEG, mozjpeg: true }).toBuffer();
    jpegs.set(fichier, jpeg);
  }
  return jpeg;
}

/** Petit serveur statique de dist/ sous la base du site, sur un port libre (jamais 4321). */
function servir(): Promise<Server> {
  const serveur = createServer(async (req, res) => {
    const url = decodeURIComponent((req.url ?? '/').split('?')[0]!);
    if (!url.startsWith(BASE)) {
      res.writeHead(404).end();
      return;
    }
    let fichier = normalize(join(DIST, url.slice(BASE.length)));
    if (!fichier.startsWith(normalize(DIST))) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(fichier) && statSync(fichier).isDirectory()) fichier = join(fichier, 'index.html');
    if (!existsSync(fichier)) {
      res.writeHead(404).end();
      return;
    }
    if (extname(fichier).toLowerCase() === '.webp') {
      try {
        const jpeg = await enJpeg(fichier);
        res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(jpeg);
      } catch {
        res.writeHead(500).end();
      }
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(fichier).toLowerCase()] ?? 'application/octet-stream' });
    res.end(readFileSync(fichier));
  });
  return new Promise((ok) => serveur.listen(0, '127.0.0.1', () => ok(serveur)));
}

type Resultat = { avertissements: string[]; erreurs: string[] };

/** PDF d'un diaporama, après chargement des images et des polices ; mesure aussi chaque diapositive. */
async function produirePdf(navigateur: Browser, origine: string, p: Production, r: Resultat): Promise<void> {
  const page = await navigateur.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    await page.goto(`${origine}${BASE}${p.diaporama}`, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(async () => {
      const images = [...document.images];
      for (const img of images) img.loading = 'eager';
      await Promise.all(
        images.map((img) =>
          img.complete
            ? null
            : new Promise((fin) => {
                img.addEventListener('load', fin);
                img.addEventListener('error', fin);
              }),
        ),
      );
      await document.fonts.ready;
    });
    // Même mesure que le test e2e du diaporama : le contenu tient dans une section de 1280 × 720.
    const debordements = await page.locator('section.diapositive').evaluateAll((sections) =>
      sections.flatMap((s) => {
        const c = s.querySelector<HTMLElement>('.diapositive-contenu');
        if (!c) return [];
        const ok = c.scrollHeight <= c.clientHeight && c.scrollWidth <= c.clientWidth;
        return ok ? [] : [`diapositive ${(s as HTMLElement).dataset['numero']} (${(s as HTMLElement).dataset['type']}) : contenu ${c.scrollWidth} × ${c.scrollHeight} pour ${c.clientWidth} × ${c.clientHeight}`];
      }),
    );
    for (const d of debordements) r.avertissements.push(`${p.diaporama} ${d}`);
    // Géométrie de la page imprimée : un défaut ici touche toutes les pages, le PDF n'est pas écrit.
    const mesure = await page.evaluate(() => ({
      largeurDocument: document.documentElement.scrollWidth,
      diapositives: [...document.querySelectorAll<HTMLElement>('section.diapositive')].map((s) => {
        const b = s.getBoundingClientRect();
        return { numero: s.dataset['numero'] ?? '?', x: b.x, largeur: b.width, hauteur: b.height };
      }),
    }));
    const fautes = controlerMiseEnPage(mesure);
    if (fautes.length > 0) {
      // Une ligne par diapositive serait illisible : les trois premières suffisent à voir le défaut.
      r.erreurs.push(`${p.pdf} : ${fautes.slice(0, 3).join(' ; ')}${fautes.length > 3 ? ` (et ${fautes.length - 3} autre(s))` : ''}`);
      return;
    }
    const nbDiapositives = await page.locator('section.diapositive').count();
    const pdf = await page.pdf({ width: '1280px', height: '720px', printBackground: true });
    const nbPages = compterPagesPdf(pdf);
    if (nbPages !== nbDiapositives) r.avertissements.push(`${p.pdf} : ${nbPages} pages pour ${nbDiapositives} diapositives`);
    await writeFile(join(DIST, p.pdf), pdf);
  } finally {
    await page.close();
  }
}

async function produire(navigateur: Browser, origine: string, p: Production, r: Resultat): Promise<void> {
  try {
    await produirePdf(navigateur, origine, p, r);
  } catch (e) {
    r.erreurs.push(`${p.pdf} : ${(e as Error).message}`);
  }
  try {
    await ecrirePptx(p.version.data, p.langue, join(racine, p.dossier), join(DIST, p.pptx));
  } catch (e) {
    r.erreurs.push(`${p.pptx} : ${(e as Error).message}`);
  }
}

async function principal(): Promise<number> {
  if (!existsSync(DIST)) {
    console.log('ERREUR : dist/ absent, lancer « pnpm build » d\'abord.');
    return 1;
  }
  const debut = Date.now();
  // Seulement les leçons visibles dans cette construction : celles dont le diaporama existe dans dist/.
  const productions = exportsAProduire(grouperVersions(chargerVersions())).filter((p) => existsSync(join(DIST, p.diaporama, 'index.html')));
  const serveur = await servir();
  const origine = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
  const navigateur = await chromium.launch();
  const r: Resultat = { avertissements: [], erreurs: [] };
  try {
    const file = [...productions];
    await Promise.all(
      Array.from({ length: PARALLELE }, async () => {
        for (let p = file.shift(); p; p = file.shift()) await produire(navigateur, origine, p, r);
      }),
    );
  } finally {
    await navigateur.close();
    serveur.close();
  }
  for (const a of r.avertissements) console.log(`avertissement : ${a}`);
  for (const e of r.erreurs) console.log(`ERREUR : ${e}`);
  const duree = ((Date.now() - debut) / 1000).toFixed(1);
  console.log(`\n${productions.length} diaporama(s) exporté(s) en PDF et PowerPoint en ${duree} s, ${r.avertissements.length} avertissement(s), ${r.erreurs.length} erreur(s).`);
  return r.erreurs.length > 0 ? 1 : 0;
}

principal().then(
  (code) => process.exit(code),
  (e: unknown) => {
    console.error(e);
    process.exit(1);
  },
);
