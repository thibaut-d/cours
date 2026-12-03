import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function axeSansViolation(page: Page) {
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
}

const selecteur = (page: Page, nom: 'Langue' | 'Language') => page.getByRole('navigation', { name: nom });

test('sélecteur : langue courante marquée, l’autre est un lien ; le clic retient le choix', async ({ page }) => {
  await page.goto('/cours/');
  const nav = selecteur(page, 'Langue');
  await expect(nav.locator('[aria-current="true"]')).toHaveText('FR');
  await expect(nav.getByRole('link')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/cours/en/');
  await expect(page.locator('[data-version-autre]')).toBeHidden();
  await axeSansViolation(page);

  await nav.getByRole('link', { name: 'EN' }).click();
  await expect(page).toHaveURL(/\/cours\/en\/$/);
  expect(await page.evaluate(() => localStorage.getItem('cours-langue'))).toBe('en');
  await expect(selecteur(page, 'Language').locator('[aria-current="true"]')).toHaveText('EN');
  await expect(page.locator('[data-version-autre]')).toBeHidden();

  // Pas de redirection : l'accueil français reste français, avec un lien vers la version anglaise.
  await page.goto('/cours/');
  await expect(page).toHaveURL(/\/cours\/$/);
  const versionAutre = page.getByRole('link', { name: 'English version' });
  await expect(versionAutre).toBeVisible();
  await expect(versionAutre).toHaveAttribute('href', '/cours/en/');
  await axeSansViolation(page);
});

test('sélecteur d’une leçon bilingue : lien vers la même leçon dans l’autre langue', async ({ page }) => {
  await page.goto('/cours/superieur/essai/essai-bilingue/');
  await expect(selecteur(page, 'Langue').getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/cours/en/superieur/essai/essai-bilingue/');
  await page.goto('/cours/en/superieur/essai/essai-bilingue/');
  await expect(selecteur(page, 'Language').getByRole('link', { name: 'FR' })).toHaveAttribute('href', '/cours/superieur/essai/essai-bilingue/');
});

test('leçon seulement en français, choix anglais : le fil d’Ariane ramène à l’accueil anglais', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cours-langue', 'en'));
  await page.goto('/cours/6e/histoire/essai-publie/');
  // Pas de version anglaise : le lien EN mène à l'accueil anglais.
  await expect(selecteur(page, 'Langue').getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/cours/en/');
  const fil = page.getByRole('navigation', { name: "Fil d'Ariane" });
  await expect(fil.getByRole('link', { name: 'Cours' })).toHaveAttribute('href', '/cours/en/');
  await expect(fil.getByRole('link', { name: 'Histoire' })).toHaveAttribute('href', '/cours/en/?matiere=histoire');
});

test('choix illisible ou inconnu : rien ne change', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cours-langue', 'de'));
  await page.goto('/cours/6e/histoire/essai-publie/');
  const fil = page.getByRole('navigation', { name: "Fil d'Ariane" });
  await expect(fil.getByRole('link', { name: 'Cours' })).toHaveAttribute('href', '/cours/');
  await page.goto('/cours/');
  await expect(page.locator('[data-version-autre]')).toBeHidden();
});

test('sans JavaScript : le lien de l’autre langue fonctionne', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/cours/');
  await selecteur(page, 'Langue').getByRole('link', { name: 'EN' }).click();
  await expect(page).toHaveURL(/\/cours\/en\/$/);
  await expect(page.locator('h1')).toHaveText('Courses');
  await ctx.close();
});

test('sélecteur : cibles >= 44 px, focus visible au clavier', async ({ page }) => {
  await page.goto('/cours/');
  for (const cible of await page.locator('.langue-choix').all()) {
    const box = (await cible.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  const lienEN = selecteur(page, 'Langue').getByRole('link', { name: 'EN' });
  // Premier élément focalisable de la page.
  await page.keyboard.press('Tab');
  await expect(lienEN).toBeFocused();
  expect(await lienEN.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
});

for (const largeur of [320, 390])
  test(`barre avec sélecteur : pas de défilement horizontal à ${largeur}px, réglages maximaux`, async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('cours-reglages', JSON.stringify({ taille: 'tres-grande', espacement: 'aere', fond: 'creme', vitesse: 1 })),
    );
    await page.setViewportSize({ width: largeur, height: 800 });
    for (const url of ['/cours/', '/cours/en/', '/cours/6e/histoire/essai-publie/']) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
