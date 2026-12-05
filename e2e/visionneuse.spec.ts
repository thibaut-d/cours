import { expect, test, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Visionneuse d'images de la fiche (revue finale NLP, constat I2) : sur un téléphone, un schéma large ne se
// lit pas dans la carte ; un toucher l'ouvre en plein écran, en grand, avec ses étiquettes.
const fiche = '/cours/6e/histoire/essai-publie/';
const anglais = '/cours/en/superieur/essai/essai-bilingue/';

test.use({ viewport: { width: 390, height: 844 } });

const figureEstuaire = (page: Page) =>
  page.locator('article.carte figure.illustration', { has: page.locator('.etiquette', { hasText: /^(Le Havre|1)$/ }) });
const visionneuse = (page: Page) => page.getByRole('dialog', { name: 'Image agrandie' });

async function largeur(l: Locator): Promise<number> {
  return (await l.boundingBox())!.width;
}

test("un lien « Agrandir l'image » ouvre l'image en grand, avec ses étiquettes ; Échap ferme et rend le focus", async ({ page }) => {
  await page.goto(fiche);
  const figure = figureEstuaire(page);
  const lien = figure.getByRole('link', { name: "Agrandir l'image" });
  await expect(lien).toBeVisible();
  const boite = (await lien.boundingBox())!;
  expect(boite.height).toBeGreaterThanOrEqual(44);
  const largeurCarte = await largeur(figure.locator('.illustration-cadre img'));

  await lien.click();
  const dialogue = visionneuse(page);
  await expect(dialogue).toBeVisible();
  // La page derrière ne défile plus tant que la visionneuse est ouverte.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  const image = dialogue.getByRole('img', { name: 'Un dégradé de couleurs avec deux villes proches' });
  await expect(image).toBeVisible();
  // L'image affichée vient de la plus grande variante, et elle est plus grande que dans la carte.
  await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
  expect(await image.evaluate((i: HTMLImageElement) => i.currentSrc)).toMatch(/\.webp$/);
  expect(await largeur(image)).toBeGreaterThan(largeurCarte * 1.5);
  // Les étiquettes restent lisibles : posées sur l'image agrandie, ou numérotées avec leur légende.
  for (const ville of ['Le Havre', 'Rouen'])
    await expect(dialogue.getByText(ville, { exact: true }).filter({ visible: true })).toHaveCount(1);

  const fermer = dialogue.getByRole('button', { name: 'Fermer' });
  await expect(fermer).toBeFocused();
  const f = (await fermer.boundingBox())!;
  expect(Math.min(f.width, f.height)).toBeGreaterThanOrEqual(44);
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialogue).toBeHidden();
  await expect(lien).toBeFocused();
  // Visionneuse fermée : la page défile de nouveau.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
});

test('chaque lien a un nom distinct, qui commence par le texte visible et nomme l’image', async ({ page }) => {
  await page.goto(fiche);
  const noms = await page.locator('main a.agrandir').evaluateAll((as) => as.map((a) => a.getAttribute('aria-label')));
  expect(noms.length).toBeGreaterThan(1);
  for (const n of noms) expect(n).toMatch(/^Agrandir l'image : ./);
  await expect(figureEstuaire(page).getByRole('link', { name: "Agrandir l'image : Un dégradé de couleurs avec deux villes proches", exact: true })).toBeVisible();
});

test('plus de cinq étiquettes : repères numérotés sur l’image agrandie, avec la légende', async ({ page }) => {
  await page.goto('/cours/professeurs/intelligence-artificielle/essai-ia-professeurs/');
  const figure = page.locator('article.carte figure.illustration', { has: page.locator('.legende-image li', { hasText: 'Corpus' }) });
  await figure.getByRole('link', { name: /^Agrandir l'image/ }).click();
  const dialogue = visionneuse(page);
  await expect(dialogue).toBeVisible();
  await expect(dialogue.locator('.etiquette')).toHaveText(['1', '2', '3', '4', '5', '6']);
  await expect(dialogue.locator('.etiquette').first()).toBeVisible();
  await expect(dialogue.locator('.legende-image li')).toHaveText(['Corpus', 'Jetons', 'Prédiction', 'Erreur', 'Ajustement', 'Test']);
  await expect(dialogue.locator('.legende-image')).toBeVisible();
  // La zone de l'image est un groupe nommé d'après l'image.
  await expect(dialogue.getByRole('group', { name: "Un dégradé de couleurs pour l'essai" })).toBeVisible();
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
});

test('sans <dialog> modal, le lien ouvre simplement le fichier de l’image', async ({ page }) => {
  await page.addInitScript(() => {
    // Simulation d'un navigateur ancien.
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  });
  await page.goto(fiche);
  await figureEstuaire(page).getByRole('link', { name: /^Agrandir l'image/ }).click();
  await expect(page).toHaveURL(/\.webp$/);
});

test('au clavier : Entrée ouvre, le bouton Fermer ferme et le focus revient au lien', async ({ page }) => {
  await page.goto(fiche);
  const lien = figureEstuaire(page).getByRole('link', { name: "Agrandir l'image" });
  await lien.focus();
  await page.keyboard.press('Enter');
  const dialogue = visionneuse(page);
  await expect(dialogue).toBeVisible();
  await page.keyboard.press('Enter'); // le bouton Fermer a le focus
  await expect(dialogue).toBeHidden();
  await expect(lien).toBeFocused();
});

test("toucher l'image elle-même l'ouvre aussi", async ({ page }) => {
  await page.goto(fiche);
  const figure = figureEstuaire(page);
  await figure.locator('.illustration-cadre img').click();
  await expect(visionneuse(page)).toBeVisible();
  await visionneuse(page).getByRole('button', { name: 'Fermer' }).click();
  await expect(visionneuse(page)).toBeHidden();
  await expect(figure.getByRole('link', { name: "Agrandir l'image" })).toBeFocused();
});

test("l'image d'un « En savoir plus » s'agrandit aussi", async ({ page }) => {
  await page.goto(fiche);
  const details = page.locator('details.en-savoir-plus', { has: page.locator('img[alt="Schéma du détail"]') }).first();
  await details.locator('summary').click();
  await details.getByRole('link', { name: "Agrandir l'image" }).click();
  await expect(visionneuse(page).getByRole('img', { name: 'Schéma du détail' })).toBeVisible();
});

test('chaque image de la fiche a son lien, sauf celles du diaporama', async ({ page }) => {
  await page.goto(fiche);
  const images = await page.locator('main figure.illustration img').count();
  expect(images).toBeGreaterThan(0);
  await expect(page.locator('main figure.illustration a.agrandir')).toHaveCount(images);
  await page.goto(`${fiche}diaporama/`);
  await expect(page.locator('a.agrandir')).toHaveCount(0);
});

test('libellés en anglais sur une leçon en anglais', async ({ page }) => {
  await page.goto(anglais);
  await page.getByRole('link', { name: 'Enlarge image' }).first().click();
  const dialogue = page.getByRole('dialog', { name: 'Enlarged image' });
  await expect(dialogue).toBeVisible();
  await expect(dialogue.getByRole('button', { name: 'Close' })).toBeFocused();
});

test("sur grand écran, l'image tient entière dans la fenêtre", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(fiche);
  await figureEstuaire(page).getByRole('link', { name: "Agrandir l'image" }).click();
  const image = visionneuse(page).locator('img');
  await expect(image).toBeVisible();
  const b = (await image.boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.y).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(1280);
  expect(b.y + b.height).toBeLessThanOrEqual(800);
  expect(b.width).toBeGreaterThan(600);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test("le lien mène au fichier de l'image", async ({ page, request }) => {
    await page.goto(fiche);
    const lien = figureEstuaire(page).getByRole('link', { name: "Agrandir l'image" });
    const href = await lien.getAttribute('href');
    expect(href).toMatch(/\.webp$/);
    const reponse = await request.get(new URL(href!, page.url()).href);
    expect(reponse.ok()).toBe(true);
    expect(reponse.headers()['content-type']).toMatch(/^image\//);
  });
});

// Diaporama en portrait sur un téléphone : la diapositive 16:9 n'est qu'une bande ; une invite discrète
// propose de tourner le téléphone, sans recouvrir la diapositive.
const diaporama = `${fiche}diaporama/`;
const invite = (page: Page) => page.getByText('Tournez le téléphone pour agrandir la diapositive');

test('diaporama en portrait : invite visible, hors de la diapositive, et refermable', async ({ page }) => {
  await page.goto(diaporama);
  await expect(invite(page)).toBeVisible();
  const i = (await page.locator('.invite-rotation').boundingBox())!;
  const d = (await page.locator('section.diapositive.courante').boundingBox())!;
  const recouvre = i.y < d.y + d.height && d.y < i.y + i.height;
  expect(recouvre).toBe(false);
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);

  const masquer = page.getByRole('button', { name: 'Masquer ce conseil' });
  const m = (await masquer.boundingBox())!;
  expect(Math.min(m.width, m.height)).toBeGreaterThanOrEqual(44);
  await masquer.click();
  await expect(invite(page)).toBeHidden();
  // Fermée pour la session : elle ne revient pas au rechargement.
  await page.reload();
  await expect(page.locator('section.diapositive.courante')).toBeVisible();
  await expect(invite(page)).toBeHidden();
});

test('diaporama : invite absente en paysage, sur grand écran et à l’impression', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(diaporama);
  await expect(page.locator('section.diapositive.courante')).toBeVisible();
  await expect(invite(page)).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(invite(page)).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(invite(page)).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(invite(page)).toBeHidden();
});

test("diaporama en anglais : l'invite est traduite", async ({ page }) => {
  await page.goto(`${anglais}diaporama/`);
  await expect(page.getByText('Turn your phone to enlarge the slide')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hide this tip' })).toBeVisible();
});
