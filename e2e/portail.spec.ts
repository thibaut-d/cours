import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function axeSansViolation(page: Page) {
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
}

// Sur téléphone, le menu de l'en-tête est replié derrière un bouton.
async function ouvrirMenuSiReplie(page: Page) {
  const bouton = page.locator('header [data-aw-toggle-menu]');
  if (await bouton.isVisible()) await bouton.click();
}

test('page du portail : en-tête, menu et thème sombre', async ({ page }) => {
  await page.goto('/');
  await ouvrirMenuSiReplie(page);
  await expect(page.locator('header a[href="/cours/"]')).toBeVisible();
  await expect(page.locator('header a[href="/#projets"]')).toBeVisible();
  await expect(page.locator('header a[href="/blog/"]')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await axeSansViolation(page);
});

test('portail : bascule clair / sombre, retenue et accessible', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await ouvrirMenuSiReplie(page);
  await page.locator('header [data-aw-toggle-color-scheme]').click();
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await axeSansViolation(page);
});

test('portail : police Inter servie par le site, pied de page avec le code ouvert', async ({ page }) => {
  const externes: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1')) externes.push(r.url());
  });
  await page.goto('/');
  const ff = await page.locator('body').evaluate((e) => getComputedStyle(e).fontFamily);
  expect(ff).toContain('Inter');
  await expect(page.locator('footer a[href="https://github.com/thibaut-d/cours"]')).toBeVisible();
  await expect(page.locator('footer a[href="https://github.com/thibaut-d"]')).toBeVisible();
  expect(externes).toEqual([]);
});
