import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const url = '/cours/6e/histoire/essai-publie/';

test('revenir en haut rend le clavier au début de la leçon', async ({ page }) => {
  await page.goto(url);
  const retour = page.getByRole('link', { name: 'Revenir en haut', includeHidden: true });
  await expect(retour).toBeHidden();
  await page.locator('.sources').scrollIntoViewIfNeeded();
  await expect(retour).toBeVisible();
  await retour.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#contenu')).toBeFocused();
  await expect(page.locator('.fiche-tete h1')).toBeInViewport();
  await expect(retour).toBeHidden();
});

test('réglages appliqués et retenus', async ({ page }) => {
  await page.goto(url);
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('radio', { name: 'Aéré' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-espacement', 'aere');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-espacement', 'aere');
});

test('réglages : taille, fond, accessibilité du panneau ouvert', async ({ page }) => {
  await page.goto(url);
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('radio', { name: 'Très grande' }).check();
  await page.getByRole('radio', { name: 'Blanc' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-taille', 'tres-grande');
  await expect(page.locator('html')).toHaveAttribute('data-fond', 'blanc');
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
});

test('réglage très grande taille : le texte grossit, pas l’en-tête', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/cours/');
  const tailles = () =>
    page.evaluate(() => {
      const px = (s: string) => parseFloat(getComputedStyle(document.querySelector(s)!).fontSize);
      return { tuile: px('.tuile-titre'), entete: px('#header a'), hauteur: document.querySelector('#header')!.getBoundingClientRect().height };
    });
  const avant = await tailles();
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('radio', { name: 'Très grande' }).check();
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  const apres = await tailles();
  expect(apres.tuile).toBeGreaterThan(avant.tuile * 1.2);
  expect(apres.entete).toBe(avant.entete);
  expect(apres.hauteur).toBe(avant.hauteur);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('fond crème ou blanc : sans effet en thème sombre, le panneau le dit', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(url);
  const fond = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const sombre = await fond();
  await page.getByRole('button', { name: 'Réglages' }).click();
  await expect(page.getByText('En thème sombre, le fond est celui du thème.')).toBeVisible();
  await page.getByRole('radio', { name: 'Blanc' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-fond', 'blanc');
  expect(await fond()).toBe(sombre);
});

test('en-tête : sélecteur de langue et réglages atteignables au clavier, menu mobile replié', async ({ page }) => {
  await page.goto(url);
  const cibles = [page.getByRole('navigation', { name: 'Langue' }).getByRole('link', { name: 'EN' }), page.getByRole('button', { name: 'Réglages' })];
  for (const cible of cibles) {
    await expect(cible).toBeVisible();
    let atteinte = false;
    for (let i = 0; i < 8 && !atteinte; i++) {
      await page.keyboard.press('Tab');
      atteinte = await cible.evaluate((e) => e === document.activeElement);
    }
    expect(atteinte).toBe(true);
  }
});

test('menu mobile ouvert puis refermé : sélecteur de langue et réglages toujours visibles', async ({ page }) => {
  await page.goto(url);
  const menu = page.getByRole('button', { name: 'Ouvrir ou fermer le menu' });
  const langue = page.getByRole('navigation', { name: 'Langue' });
  for (const etat of ['true', 'false']) {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', etat);
    await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeVisible({ visible: etat === 'true' });
    await expect(langue.getByRole('link', { name: 'EN' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Réglages' })).toBeVisible();
  }
});

test('le bouton Réglages est sur chaque page', async ({ page }) => {
  await page.goto('/cours/');
  await expect(page.getByRole('button', { name: 'Réglages' })).toBeVisible();
});

test('écouter lit le texte de la carte', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__lu = [];
    window.speechSynthesis.speak = (u: any) => (window as any).__lu.push([u.text, u.lang]);
  });
  await page.goto(url);
  await page.route('**/api/lecture/reserver', route => route.fulfill({ status: 429 }));
  await page.getByRole('button', { name: 'Écouter', exact: true }).first().click();
  await page.waitForFunction(() => (window as any).__lu.length > 0);
  const [[texte, langue]] = await page.evaluate(() => (window as any).__lu);
  expect(texte).toContain('anthropologiquement');
  expect(langue).toBe('fr-FR');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Arrêter' })).toHaveAttribute('aria-pressed', 'true');
});

test('écouter une leçon en anglais : en-GB', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__lu = [];
    window.speechSynthesis.speak = (u: any) => (window as any).__lu.push([u.text, u.lang]);
  });
  await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
  await page.route('**/api/lecture/reserver', route => route.fulfill({ status: 503 }));
  await page.getByRole('button', { name: 'Listen', exact: true }).first().click();
  await page.waitForFunction(() => (window as any).__lu.length > 0);
  const [[, langue]] = await page.evaluate(() => (window as any).__lu);
  expect(langue).toBe('en-GB');
});

test('sans voix locale, le lecteur Microsoft reste accessible', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as any).speechSynthesis;
  });
  await page.goto(url);
  await expect(page.locator('article.carte').first()).toBeVisible();
  await expect(page.locator('article.carte').first().getByRole('button', { name: 'Écouter' })).toBeVisible();
});

test("stockage bloqué : la fiche s'affiche", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('bloqué');
      },
    });
  });
  const page = await ctx.newPage();
  await page.goto(url);
  await expect(page.locator('article.carte').first()).toBeVisible();
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('radio', { name: 'Aéré' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-espacement', 'aere');
  await ctx.close();
});
