import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const url = '/cours/6e/histoire/essai-publie/diaporama/';
const presentateur = `${url}presentateur/`;
const note = 'NOTE-ORATEUR-ESSAI';

test.use({ viewport: { width: 1280, height: 720 } });

const courante = (page: Page) => page.locator('section.diapositive.courante');
const apercu = (page: Page) => page.locator('.pres-courante section.diapositive');

// Numéro de la première diapositive qui porte la note d'essai (lu dans la vue présentateur, qui contient tout).
async function numeroAvecNote(page: Page): Promise<number> {
  await page.goto(presentateur);
  const n = await page.evaluate((texte) => {
    const s = [...document.querySelectorAll('.source-diapos section.diapositive')].find((d) => d.querySelector('.notes')?.textContent?.includes(texte));
    return s ? Number(s.getAttribute('data-numero')) : 0;
  }, note);
  expect(n).toBeGreaterThan(0);
  return n;
}

test('la touche P ouvre la vue présentateur sur la diapositive courante', async ({ page }) => {
  await page.goto(`${url}#3`);
  await expect(courante(page)).toHaveAttribute('data-numero', '3');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.keyboard.press('p')]);
  await expect(popup).toHaveURL(/diaporama\/presentateur\/#3$/);
  await expect(popup.locator('.pres-position')).toHaveText(/^3 \//);
});

test('le bouton ouvre la vue présentateur', async ({ page }) => {
  await page.goto(url);
  const bouton = page.getByRole('button', { name: 'Vue présentateur' });
  const boite = await bouton.boundingBox();
  expect(boite!.height).toBeGreaterThanOrEqual(44);
  const [popup] = await Promise.all([page.waitForEvent('popup'), bouton.click()]);
  await expect(popup).toHaveURL(/presentateur\//);
});

test('avancer dans une fenêtre avance l’autre, dans les deux sens', async ({ page, context }) => {
  await page.goto(url);
  const pres = await context.newPage();
  await pres.goto(presentateur);
  await expect(apercu(pres)).toHaveAttribute('data-numero', '1');

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(courante(page)).toHaveAttribute('data-numero', '3');
  await expect(apercu(pres)).toHaveAttribute('data-numero', '3');
  await expect(pres.locator('.pres-suivante section.diapositive')).toHaveAttribute('data-numero', '4');

  await pres.keyboard.press('ArrowLeft');
  await expect(apercu(pres)).toHaveAttribute('data-numero', '2');
  await expect(courante(page)).toHaveAttribute('data-numero', '2');

  await pres.getByRole('button', { name: 'Diapositive suivante' }).click();
  await expect(courante(page)).toHaveAttribute('data-numero', '3');

  await pres.keyboard.press('End');
  await expect(courante(page)).toHaveAttribute('data-numero', await page.locator('section.diapositive').count().then(String));
  await expect(pres.locator('.pres-fin')).toBeVisible();
});

test('les notes sont lisibles dans la vue présentateur, absentes de la vue projetée', async ({ page, context }) => {
  const n = await numeroAvecNote(page);
  await page.goto(`${presentateur}#${n}`);
  const zone = page.locator('.pres-notes-texte');
  await expect(zone).toContainText(note);
  expect(await zone.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(24);

  const projetee = await context.newPage();
  await projetee.goto(`${url}#${n}`);
  await expect(courante(projetee)).toHaveAttribute('data-numero', String(n));
  await expect(projetee.getByText(note)).toBeHidden();
  await projetee.emulateMedia({ media: 'print' });
  await expect(projetee.getByText(note)).toBeHidden();

  // Sans note : le message d'absence, pas un cadre vide.
  await page.keyboard.press('Home');
  await expect(page.locator('.pres-notes-texte')).not.toContainText(note);
});

test('portable 1280 × 800, note longue : chronomètre et boutons visibles, les notes défilent', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const n = await numeroAvecNote(page);
  await page.goto(`${presentateur}#${n}`);
  await expect(page.locator('.pres-notes-texte')).toContainText(note);
  const hauteur = await page.evaluate(() => innerHeight);
  for (const zone of ['.pres-chrono', '.pres-commandes']) {
    const boite = (await page.locator(zone).boundingBox())!;
    expect(boite.y + boite.height, zone).toBeLessThanOrEqual(hauteur);
  }
  // La zone de notes garde sa place et défile, au lieu de grandir et de pousser le reste hors de l'écran.
  expect(await page.locator('.pres-notes-texte').evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
});

test('le chronomètre démarre et se remet à zéro', async ({ page }) => {
  await page.goto(presentateur);
  const duree = page.locator('.pres-duree');
  await expect(duree).not.toHaveText('00:00', { timeout: 5000 });
  await page.getByRole('button', { name: 'Remettre à zéro' }).click();
  await expect(duree).toHaveText('00:00');
});

test('boutons de la vue présentateur : au moins 44 px', async ({ page }) => {
  await page.goto(presentateur);
  for (const b of await page.locator('.pres-grille button, .pres-grille a.commande').all()) {
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test('vue présentateur : aucune violation axe, en français et en anglais', async ({ page }) => {
  for (const adresse of [presentateur, '/cours/en/superieur/essai/essai-bilingue/diaporama/presentateur/']) {
    await page.goto(`${adresse}#2`);
    await expect(page.locator('.pres-cadre section.diapositive').first()).toBeVisible();
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations).toEqual([]);
  }
});

test('la vue présentateur anglaise est en anglais', async ({ page }) => {
  await page.goto('/cours/en/superieur/essai/essai-bilingue/diaporama/presentateur/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Notes' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reset' })).toBeVisible();
});
