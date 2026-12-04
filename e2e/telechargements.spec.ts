import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';

// Téléchargements de la fiche : le PowerPoint est fabriqué dans le navigateur au clic (rien de chargé avant),
// le PDF passe par l'impression du diaporama (`?imprimer`).

const fiche = '/cours/6e/histoire/essai-publie/';
const ficheAnglaise = '/cours/en/superieur/essai/essai-bilingue/';

/** Fichiers d'une archive zip (répertoire central ; entrées stockées ou compressées « deflate »). */
function lireZip(chemin: string): Map<string, Buffer> {
  const zip = readFileSync(chemin);
  let fin = zip.length - 22;
  while (fin >= 0 && zip.readUInt32LE(fin) !== 0x06054b50) fin--;
  if (fin < 0) throw new Error('archive zip illisible');
  const fichiers = new Map<string, Buffer>();
  let pos = zip.readUInt32LE(fin + 16);
  for (let i = 0; i < zip.readUInt16LE(fin + 10); i++) {
    const [methode, taille, longNom] = [zip.readUInt16LE(pos + 10), zip.readUInt32LE(pos + 20), zip.readUInt16LE(pos + 28)];
    const local = zip.readUInt32LE(pos + 42);
    const debut = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const brut = zip.subarray(debut, debut + taille);
    fichiers.set(zip.toString('utf8', pos + 46, pos + 46 + longNom), methode === 8 ? inflateRawSync(brut) : brut);
    pos += 46 + longNom + zip.readUInt16LE(pos + 30) + zip.readUInt16LE(pos + 32);
  }
  return fichiers;
}

/** Ce qu'il y a dans le PowerPoint téléchargé : diapositives, textes des notes, médias. */
function contenuPptx(chemin: string) {
  const zip = lireZip(chemin);
  const noms = [...zip.keys()];
  return {
    diapositives: noms.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).length,
    notes: noms.filter((n) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n)).map((n) => zip.get(n)!.toString('utf8')),
    medias: noms.filter((n) => n.startsWith('ppt/media/') && !n.endsWith('/')),
  };
}

/** Nombre de diapositives du diaporama voisin (même plan que diapositives.json). */
async function diapositivesDuDiaporama(page: Page, ficheAdresse: string): Promise<number> {
  const autre = await page.context().newPage();
  await autre.goto(`${ficheAdresse}diaporama/`);
  const n = await autre.locator('section.diapositive').count();
  await autre.close();
  return n;
}

// Morceaux du PowerPoint, chargés seulement au clic : rendu (pptx + pptxgenjs), fournisseur d'images, données.
const MORCEAUX_PPTX = /\/_astro\/(pptx|images-navigateur)\.[\w-]+\.js$|diapositives\.json$/;

test('PowerPoint : rien de chargé avant le clic, « Préparation… » pendant, fichier complet ensuite', async ({ page }, info) => {
  const requetes: string[] = [];
  page.on('request', (r) => requetes.push(r.url()));
  // Les données n'arrivent que lorsqu'on les libère : l'état « Préparation… » reste observable.
  let liberer!: () => void;
  const retenue = new Promise<void>((ok) => (liberer = ok));
  await page.route('**/diapositives.json', async (route) => {
    await retenue;
    await route.continue();
  });

  await page.goto(fiche);
  await page.waitForLoadState('networkidle');
  expect(requetes.filter((u) => MORCEAUX_PPTX.test(u))).toEqual([]);

  const bouton = page.locator('button.telecharger-pptx');
  await expect(bouton).toHaveAccessibleName('PowerPoint');
  const telechargement = page.waitForEvent('download');
  await bouton.click();
  await expect(bouton).toBeDisabled();
  await expect(bouton).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('button', { name: 'Préparation…' })).toBeVisible();
  liberer();

  const fichier = await telechargement;
  expect(fichier.suggestedFilename()).toBe('essai-publie.pptx');
  const chemin = info.outputPath('essai-publie.pptx');
  await fichier.saveAs(chemin);
  expect(requetes.some((u) => /\/_astro\/pptx\.[\w-]+\.js$/.test(u))).toBe(true);
  await expect(bouton).toBeEnabled();
  await expect(bouton).toHaveAccessibleName('PowerPoint');
  await expect(page.locator('.fiche-exports-erreur')).toBeHidden();

  const pptx = contenuPptx(chemin);
  const plan = (await (await page.request.get(`${fiche}diaporama/diapositives.json`)).json()) as { plan: unknown[] };
  expect(pptx.diapositives).toBe(plan.plan.length);
  expect(pptx.diapositives).toBe(await diapositivesDuDiaporama(page, fiche));
  // Notes de l'orateur : celles de la leçon, et la note de génération sur la diapositive de titre.
  expect(pptx.notes.some((n) => n.includes('NOTE-ORATEUR-ESSAI'))).toBe(true);
  expect(pptx.notes.some((n) => n.includes('Ce fichier est produit depuis le site'))).toBe(true);
  // Images de la leçon et pictogramme, convertis en PNG ou JPEG (ni WebP ni SVG).
  // L'image d'essai, opaque, devient du JPEG ; le pictogramme, transparent, du PNG.
  expect(pptx.medias.some((m) => m.endsWith('.jpeg'))).toBe(true);
  expect(pptx.medias.some((m) => m.endsWith('.png'))).toBe(true);
  for (const m of pptx.medias) expect(m).toMatch(/\.(png|jpeg)$/);
});

test('PowerPoint : images lues dans une variante réduite déjà publiée pour la fiche, puis libérées', async ({ page }) => {
  // Compte les images décodées (createImageBitmap) et celles libérées (close) pendant la préparation.
  await page.addInitScript(() => {
    const w = window as unknown as { bitmaps: { ouvertes: number; fermees: number } };
    w.bitmaps = { ouvertes: 0, fermees: 0 };
    const creer = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (...args: Parameters<typeof createImageBitmap>) => {
      const b = await creer(...args);
      w.bitmaps.ouvertes++;
      const fermer = b.close.bind(b);
      b.close = () => {
        w.bitmaps.fermees++;
        fermer();
      };
      return b;
    }) as typeof createImageBitmap;
  });
  await page.goto(fiche);
  // Adresses des images de la fiche (variantes servies par srcset) : le PowerPoint n'en lit pas d'autre.
  const variantes = await page.locator('figure.illustration img').evaluateAll((imgs) =>
    imgs.flatMap((i) => [(i as HTMLImageElement).src, ...(i as HTMLImageElement).srcset.split(',').map((s) => new URL(s.trim().split(/\s+/)[0]!, location.href).href)]),
  );
  const donnees = (await (await page.request.get(`${fiche}diaporama/diapositives.json`)).json()) as { images: Record<string, { url: string }> };
  const adresses = Object.values(donnees.images).map((i) => new URL(i.url, page.url()).href);
  expect(adresses.length).toBeGreaterThan(0);
  for (const a of adresses) expect(variantes).toContain(a);

  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PowerPoint' }).click();
  await telechargement;
  const bitmaps = await page.evaluate(() => (window as unknown as { bitmaps: { ouvertes: number; fermees: number } }).bitmaps);
  expect(bitmaps.ouvertes).toBeGreaterThan(0);
  expect(bitmaps.fermees).toBe(bitmaps.ouvertes);
});

test('PowerPoint anglais : nom suffixé -en, autant de diapositives que le diaporama', async ({ page }, info) => {
  await page.goto(ficheAnglaise);
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PowerPoint' }).click();
  const fichier = await telechargement;
  expect(fichier.suggestedFilename()).toBe('essai-bilingue-en.pptx');
  const chemin = info.outputPath('essai-bilingue-en.pptx');
  await fichier.saveAs(chemin);
  expect(contenuPptx(chemin).diapositives).toBe(await diapositivesDuDiaporama(page, ficheAnglaise));
});

test('PowerPoint : une image illisible ne fait pas échouer le fichier', async ({ page }, info) => {
  await page.route('**/_astro/essai.*.webp', (route) => route.fulfill({ status: 404 }));
  await page.goto(fiche);
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PowerPoint' }).click();
  const chemin = info.outputPath('sans-image.pptx');
  await (await telechargement).saveAs(chemin);
  const pptx = contenuPptx(chemin);
  expect(pptx.diapositives).toBe(await diapositivesDuDiaporama(page, fiche));
  // Il ne reste que le pictogramme (PNG) : aucune image de la leçon (JPEG).
  expect(pptx.medias.length).toBeGreaterThan(0);
  expect(pptx.medias.filter((m) => !m.endsWith('.png'))).toEqual([]);
  await expect(page.locator('.fiche-exports-erreur')).toBeHidden();
});

test('PowerPoint : en cas d’échec, message clair, puis nouvel essai possible', async ({ page }) => {
  await page.route('**/diapositives.json', (route) => route.fulfill({ status: 500 }));
  await page.goto(fiche);
  const bouton = page.getByRole('button', { name: 'PowerPoint' });
  await bouton.click();
  const erreur = page.locator('.fiche-exports-erreur');
  await expect(erreur).toBeVisible();
  await expect(erreur).toHaveText('Le PowerPoint n\'a pas pu être préparé. Réessayez ou utilisez le PDF.');
  await expect(erreur).toHaveAttribute('role', 'alert');
  await expect(bouton).toBeEnabled();
  await expect(bouton).toBeFocused();

  await page.unroute('**/diapositives.json');
  const telechargement = page.waitForEvent('download');
  await bouton.click();
  expect((await telechargement).suggestedFilename()).toBe('essai-publie.pptx');
  await expect(erreur).toBeHidden();
});

test('PowerPoint anglais : message d’échec en anglais', async ({ page }) => {
  await page.route('**/diapositives.json', (route) => route.fulfill({ status: 500 }));
  await page.goto(ficheAnglaise);
  await page.getByRole('button', { name: 'PowerPoint' }).click();
  await expect(page.locator('.fiche-exports-erreur')).toHaveText('The PowerPoint could not be prepared. Try again or use the PDF.');
});

/** Remplace `window.print` par un espion qui note, à chaque appel, si toutes les images étaient chargées. */
async function espionnerImpression(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { impressions: { imagesChargees: boolean; images: number }[] };
    w.impressions = [];
    window.print = () => {
      const images = [...document.images];
      w.impressions.push({ imagesChargees: images.every((i) => i.complete && i.naturalWidth > 0), images: images.length });
    };
  });
}

const impressions = (page: Page) => page.evaluate(() => (window as unknown as { impressions: { imagesChargees: boolean; images: number }[] }).impressions);

test('PDF : le diaporama s’ouvre en ?imprimer et lance l’impression une fois, images chargées', async ({ page }) => {
  await espionnerImpression(page);
  await page.goto(fiche);
  await page.getByRole('link', { name: 'PDF' }).click();
  await expect(page).toHaveURL(new RegExp(`${fiche}diaporama/\\?imprimer`));
  await expect.poll(() => impressions(page).then((i) => i.length)).toBe(1);
  const [appel] = await impressions(page);
  expect(appel!.images).toBeGreaterThan(1);
  expect(appel!.imagesChargees).toBe(true);
  await page.waitForTimeout(500);
  expect(await impressions(page)).toHaveLength(1);

  // Aide visible à l'écran, dans la fenêtre ; jamais imprimée.
  const aide = page.locator('.aide-impression');
  await expect(aide).toBeVisible();
  // Espaces fines insécables de la typographie française : toHaveText les compte comme des espaces.
  await expect(aide).toHaveText("Choisissez « Enregistrer au format PDF » dans la fenêtre d'impression.");
  const boite = (await aide.boundingBox())!;
  expect(boite.x).toBeGreaterThanOrEqual(0);
  expect(boite.x + boite.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.emulateMedia({ media: 'print' });
  await expect(aide).toBeHidden();

  // Images imprimées en JPEG (Chromium recopie un JPEG tel quel dans le PDF, mais stocke un WebP décompressé).
  const imprimees = await page.locator('section.diapositive img').evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).currentSrc));
  expect(imprimees.length).toBeGreaterThan(1);
  for (const src of imprimees) expect(src).toMatch(/\.jpg$/);
});

test('PDF : le fichier enregistré reste léger (images JPEG)', async ({ page }) => {
  await espionnerImpression(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${fiche}diaporama/?imprimer`);
  await expect.poll(() => impressions(page).then((i) => i.length)).toBe(1);
  await page.emulateMedia({ media: 'print' });
  // Même moteur que « Enregistrer au format PDF » de Chrome, après le remplacement des images par imprimer().
  const pdf = await page.pdf({ width: '1280px', height: '720px', printBackground: true });
  expect(pdf.length).toBeLessThan(3_000_000);

  // Le même diaporama imprimé avec ses WebP (sans `?imprimer`) : nettement plus lourd.
  const webp = await page.context().newPage();
  await webp.setViewportSize({ width: 1280, height: 800 });
  await webp.goto(`${fiche}diaporama/`);
  await webp.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager';
        return img.complete ? null : new Promise((fin) => img.addEventListener('load', fin, { once: true }));
      }),
    ),
  );
  await webp.emulateMedia({ media: 'print' });
  const pdfWebp = await webp.pdf({ width: '1280px', height: '720px', printBackground: true });
  expect(pdf.length).toBeLessThan(pdfWebp.length * 0.8);
});

test('PDF : après l’impression, l’aide disparaît et la diapositive reprend toute la fenêtre', async ({ page }) => {
  await espionnerImpression(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(`${fiche}diaporama/?imprimer`);
  await expect.poll(() => impressions(page).then((i) => i.length)).toBe(1);
  await expect(page.locator('.aide-impression')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(page.locator('.aide-impression')).toBeHidden();
  // 16:9 dans une fenêtre 16:9 : la diapositive la remplit, sans bande réservée en haut.
  await expect.poll(async () => (await page.locator('section.diapositive.courante').boundingBox())!.height).toBeGreaterThan(719);
});

test('PDF anglais : aide en anglais ; diaporama ordinaire sans ?imprimer : ni aide ni impression', async ({ page }) => {
  await espionnerImpression(page);
  await page.goto(`${ficheAnglaise}diaporama/?imprimer`);
  await expect(page.locator('.aide-impression')).toHaveText('Choose “Save as PDF” in the print dialog.');
  await expect.poll(() => impressions(page).then((i) => i.length)).toBe(1);

  await page.goto(`${ficheAnglaise}diaporama/`);
  await expect(page.locator('section.diapositive.courante')).toBeVisible();
  await expect(page.locator('.aide-impression')).toBeHidden();
  await page.waitForTimeout(300);
  expect(await impressions(page)).toHaveLength(0);
});

for (const taille of [
  { width: 1280, height: 800 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
])
  test(`PDF : l’aide ne recouvre jamais la diapositive (${taille.width} × ${taille.height})`, async ({ page }) => {
    await espionnerImpression(page);
    await page.setViewportSize(taille);
    await page.goto(`${fiche}diaporama/?imprimer`);
    await expect.poll(() => impressions(page).then((i) => i.length)).toBe(1);
    const aide = (await page.locator('.aide-impression').boundingBox())!;
    const diapo = (await page.locator('section.diapositive.courante').boundingBox())!;
    // L'aide est entièrement au-dessus de la diapositive, et la diapositive tient dans la fenêtre.
    expect(aide.y + aide.height).toBeLessThanOrEqual(diapo.y);
    expect(diapo.y + diapo.height).toBeLessThanOrEqual(taille.height + 0.5);
    expect(diapo.x).toBeGreaterThanOrEqual(-0.5);
    expect(diapo.x + diapo.width).toBeLessThanOrEqual(taille.width + 0.5);
  });

test('boutons de la fiche : même largeur sur grand écran, 2 + 1 régulier sur téléphone', async ({ page }) => {
  const boites = () =>
    page.locator('.fiche-exports .bouton').evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y, w: r.width })));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(fiche);
  await expect(page.locator('button.telecharger-pptx')).toBeVisible();
  const [d, p, x] = await boites();
  // Une rangée de trois boutons de même largeur.
  expect(p!.y).toBe(d!.y);
  expect(x!.y).toBe(d!.y);
  expect(Math.abs(p!.w - d!.w)).toBeLessThanOrEqual(1);
  expect(Math.abs(x!.w - d!.w)).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 390, height: 844 });
  const [d2, p2, x2] = await boites();
  // Diaporama et PDF : deux moitiés égales ; PowerPoint seul sur la seconde ligne, toute la largeur.
  expect(p2!.y).toBe(d2!.y);
  expect(Math.abs(p2!.w - d2!.w)).toBeLessThanOrEqual(1);
  expect(x2!.y).toBeGreaterThan(d2!.y);
  expect(Math.abs(x2!.w - (p2!.x + p2!.w - d2!.x))).toBeLessThanOrEqual(1);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('pas de bouton PowerPoint (il ne marcherait pas) ; diaporama et PDF restent des liens', async ({ page }) => {
    await page.goto(fiche);
    await expect(page.locator('button.telecharger-pptx')).toBeHidden();
    await expect(page.getByRole('button', { name: 'PowerPoint' })).toHaveCount(0);
    await expect(page.locator('.fiche-exports a')).toHaveText(['Diaporama', 'PDF']);
    await expect(page.locator('.fiche-exports a').first()).toBeVisible();
  });
});
