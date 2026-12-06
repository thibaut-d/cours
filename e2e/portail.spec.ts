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

const BOITES = [
  { titre: 'Algiagraph', hrefs: ['https://algiagraph.com', 'https://github.com/thibaut-d/hyphagraph'] },
  { titre: 'Brindilo', hrefs: ['https://brindilo.com'] },
  { titre: 'Cours', hrefs: ['/cours/'] },
  { titre: 'Blog', hrefs: ['/blog/'] },
];

for (const largeur of [390, 1280]) {
  for (const schema of ['light', 'dark'] as const) {
    test(`accueil à ${largeur} px (${schema}) : quatre boîtes, liens, pas de défilement horizontal, Axe`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 900 });
      await page.emulateMedia({ colorScheme: schema });
      await page.goto('/');
      const boites = page.locator('#projets article');
      await expect(boites).toHaveCount(4);
      for (const [i, b] of BOITES.entries()) {
        const boite = boites.nth(i);
        await expect(boite).toBeVisible();
        await expect(boite.locator('h2')).toHaveText(b.titre);
        const hrefs = await boite.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
        expect(hrefs).toEqual(b.hrefs);
      }
      await expect(boites.nth(2)).toContainText(/\d+ leçons?, en français et en anglais/);
      await expect(boites.nth(3)).toContainText(/Dernier article : \d/); // date du billet le plus récent
      const debordement = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(debordement).toBe(false);
      await axeSansViolation(page);
    });
  }
}

// Caddy sert dist/404.html pour toute adresse inconnue (deploy/seedwy.caddy) ; astro preview fait de même.
for (const adresse of ['/404.html', '/page-qui-n-existe-pas/', '/cours/lecon-qui-n-existe-pas/']) {
  test(`page introuvable (${adresse}) : message, liens vers l'accueil et les cours, Axe`, async ({ page }) => {
    await page.goto(adresse);
    await expect(page.locator('h1')).toHaveText('Page introuvable');
    await expect(page.locator('main a[href="/"]')).toHaveText("Retour à l'accueil");
    await expect(page.locator('main a[href="/cours/"]')).toHaveText('Voir les cours');
    await axeSansViolation(page);
  });
}
