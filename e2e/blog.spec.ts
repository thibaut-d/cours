import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Blog du portail, construit à partir des billets de test (e2e/contenu-test/blog/).

async function axeSansViolation(page: Page) {
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
}

async function sansDefilementHorizontal(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
}

test('/blog/ liste les deux billets publiés, le plus récent d’abord, sans le brouillon', async ({ page }) => {
  await page.goto('/blog/');
  await expect(page.locator('h1')).toHaveText('Blog');
  const titres = page.locator('main article h2');
  await expect(titres).toHaveText([/Billet complet/, 'Billet minimal']);
  await expect(page.locator('main')).not.toContainText('Billet en brouillon');
  await expect(page.locator('main article a[href="/blog/essai-complet/"]').first()).toBeVisible();
  await sansDefilementHorizontal(page);
  await axeSansViolation(page);
});

test('billet complet : image, catégorie, étiquettes, bouton « Télécharger (PPTX) »', async ({ page }) => {
  await page.goto('/blog/essai-complet/');
  await expect(page.locator('h1')).toContainText('Billet complet');
  await expect(page).toHaveTitle(/Billet complet/);
  await expect(page.locator('article header img')).toHaveCount(1);
  const bouton = page.getByRole('link', { name: /Télécharger \(PPTX\)/ });
  await expect(bouton).toHaveCount(1);
  await expect(bouton).toHaveAttribute('href', 'https://example.com/essai.pptx');
  await expect(page.locator('main')).toContainText("Diaporama d'essai");
  await expect(page.locator('article a[href="/blog/categorie/article/"]')).toHaveText('Article');
  await expect(page.locator('article a[href="/blog/etiquette/nlp/"]')).toHaveText('NLP');
  await expect(page.locator('.prose h2')).toHaveText('Un intertitre');
  // Typographie française : espace fine insécable avant les deux-points.
  expect(await page.locator('h1').textContent()).toContain('complet\u202f:');
  await sansDefilementHorizontal(page);
  await axeSansViolation(page);
});

test('billet minimal : sans image ni téléchargement, il s’affiche', async ({ page }) => {
  await page.goto('/blog/essai-minimal/');
  await expect(page.locator('h1')).toHaveText('Billet minimal');
  await expect(page.locator('.prose')).toContainText('Le corps du billet minimal.');
  await expect(page.locator('article header img')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Télécharger/ })).toHaveCount(0);
  await axeSansViolation(page);
});

test('catégorie, étiquette et flux RSS répondent', async ({ page, request }) => {
  await page.goto('/blog/categorie/introduction/');
  await expect(page.locator('h1')).toContainText('Introduction');
  await expect(page.locator('main article h2')).toHaveText(['Billet minimal']);
  await axeSansViolation(page);

  await page.goto('/blog/etiquette/nlp/');
  await expect(page.locator('main article h2')).toHaveText([/Billet complet/]);

  const rss = await request.get('/rss.xml');
  expect(rss.status()).toBe(200);
  const xml = await rss.text();
  expect(xml).toContain('<rss');
  expect(xml).toContain('https://seedwy.com/blog/essai-complet/');
  expect(xml).not.toContain('Billet en brouillon');
});

test('accueil : « Derniers articles » et date du dernier billet dans la boîte Blog', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#derniers-articles');
  await expect(section.locator('h2')).toHaveText('Derniers articles');
  await expect(section.locator('article')).toHaveCount(2);
  await expect(section.locator('a[href="/blog/essai-complet/"]').first()).toBeVisible();
  const liensBlog = section.getByRole('link', { name: 'Tous les articles' });
  await expect(liensBlog).toHaveCount(2);
  await expect(page.locator('#projets article').first()).toContainText('Dernier article : 1er février 2026');
  await axeSansViolation(page);
  await liensBlog.last().click();
  await expect(page).toHaveURL('/blog/');
});

test('billet et liste en sombre, à 1280 px : Axe sans violation', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const adresse of ['/blog/', '/blog/essai-complet/']) {
    await page.goto(adresse);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await axeSansViolation(page);
  }
});
