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
  // La page ne défile plus derrière la visionneuse fermée : la fiche redevient la page.
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden');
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
