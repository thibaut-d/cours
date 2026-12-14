// Contrôle des diaporamas à la publication (`pnpm verifier-diaporamas`, après `pnpm build`) : chaque
// diaporama présent dans dist/ est ouvert dans Chromium, en émulation d'impression. Une mise en page imprimée
// fausse (diapositive décalée, document plus large qu'une page : tout le PDF serait réduit) est une erreur
// (code de sortie 1) ; une diapositive qui déborde n'est qu'un avertissement. Le PDF est produit par
// l'impression du diaporama chez le lecteur et le PowerPoint dans son navigateur : ce script n'écrit aucun
// fichier et vérifie même qu'aucun export de cours n'est resté dans dist/.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, relative, sep } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { exportInterdit, controlerDiaporamasTrouves, controlerMiseEnPage } from '../src/exports/fichiers';

const DIST = 'dist';
const BASE = '/'; // site servi à la racine (astro.config.mjs) ; les diaporamas sont sous dist/cours/
const PARALLELE = 4;

/** Dossiers (relatifs à dist/, séparateur `/`) contenant un diaporama construit. */
function trouverDiaporamas(dossier: string): string[] {
  const trouves: string[] = [];
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    if (!e.isDirectory()) continue;
    if (e.name === 'diaporama' && existsSync(join(chemin, 'index.html'))) trouves.push(`${relative(DIST, chemin).split(sep).join('/')}/`);
    else trouves.push(...trouverDiaporamas(chemin));
  }
  return trouves.sort();
}

/** Exports statiques non autorisés dans dist/. */
function fichiersInterdits(dossier: string): string[] {
  const trouves: string[] = [];
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) trouves.push(...fichiersInterdits(chemin));
    else {
      const fichier = relative(DIST, chemin).split(sep).join('/');
      if (exportInterdit(fichier)) trouves.push(fichier);
    }
  }
  return trouves;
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

/** Petit serveur statique de dist/ à la racine du site, sur un port libre (jamais 4321). */
function servir(): Promise<Server> {
  const serveur = createServer((req, res) => {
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
    res.writeHead(200, { 'Content-Type': TYPES[extname(fichier).toLowerCase()] ?? 'application/octet-stream' });
    res.end(readFileSync(fichier));
  });
  return new Promise((ok) => serveur.listen(0, '127.0.0.1', () => ok(serveur)));
}

type Resultat = { avertissements: string[]; erreurs: string[] };

/** Mesure un diaporama en émulation d'impression, après chargement des images et des polices. */
async function verifier(navigateur: Browser, origine: string, diaporama: string, r: Resultat): Promise<void> {
  const page = await navigateur.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    await page.goto(`${origine}${BASE}${diaporama}`, { waitUntil: 'load' });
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
    for (const d of debordements) r.avertissements.push(`${diaporama} ${d}`);
    // Géométrie de la page imprimée : un défaut ici touche toutes les pages du PDF.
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
      r.erreurs.push(`${diaporama} : ${fautes.slice(0, 3).join(' ; ')}${fautes.length > 3 ? ` (et ${fautes.length - 3} autre(s))` : ''}`);
    }
  } finally {
    await page.close();
  }
}

async function principal(): Promise<number> {
  if (!existsSync(DIST)) {
    console.log('ERREUR : dist/ absent, lancer « pnpm build » d\'abord.');
    return 1;
  }
  const debut = Date.now();
  const diaporamas = trouverDiaporamas(DIST);
  const r: Resultat = { avertissements: [], erreurs: controlerDiaporamasTrouves(diaporamas) };
  const serveur = await servir();
  const origine = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
  const navigateur = await chromium.launch();
  try {
    const file = [...diaporamas];
    await Promise.all(
      Array.from({ length: PARALLELE }, async () => {
        for (let d = file.shift(); d; d = file.shift()) {
          try {
            await verifier(navigateur, origine, d, r);
          } catch (e) {
            r.erreurs.push(`${d} : ${(e as Error).message}`);
          }
        }
      }),
    );
  } finally {
    await navigateur.close();
    serveur.close();
  }
  for (const f of fichiersInterdits(DIST)) r.erreurs.push(`${f} : export statique interdit (seuls les deux PDF du CV sont autorisés)`);
  for (const a of r.avertissements) console.log(`avertissement : ${a}`);
  for (const e of r.erreurs) console.log(`ERREUR : ${e}`);
  const duree = ((Date.now() - debut) / 1000).toFixed(1);
  console.log(`\n${diaporamas.length} diaporama(s) vérifié(s) en ${duree} s, ${r.avertissements.length} avertissement(s), ${r.erreurs.length} erreur(s).`);
  return r.erreurs.length > 0 ? 1 : 0;
}

principal().then(
  (code) => process.exit(code),
  (e: unknown) => {
    console.error(e);
    process.exit(1);
  },
);
