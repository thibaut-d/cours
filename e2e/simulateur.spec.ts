import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const url = '/cours/superieur/essai/essai-calcul/';

test('le lecteur prédit, essaie, puis lit le verdict, au clavier', async ({ page }) => {
  await page.goto(url);
  const bloc = page.locator('[data-simulateur="pas-de-temps"]');
  // Les réglages attendent la prédiction.
  await expect(bloc.getByRole('radio', { name: '0,2 s' })).toBeHidden();
  await bloc.getByRole('radio', { name: 'Environ 3,8 m trop loin' }).focus();
  await page.keyboard.press('Space');
  await expect(bloc.getByText('Vérifie : règle le pas sur 0,2 s.')).toBeVisible();
  await expect(bloc.locator('.verdict')).toBeEmpty();
  await bloc.getByRole('radio', { name: '0,4 s' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(bloc.locator('.bilan')).toContainText('3,78 m');
  await expect(bloc.locator('.verdict')).toContainText('Bien prédit.');
  await bloc.getByRole('slider').focus();
  await page.keyboard.press('Home');
  await expect(bloc.locator('.instant')).toContainText('Pas 0');
  // Le bilan attend la fin du calcul.
  await expect(bloc.locator('.bilan')).toBeEmpty();
});

test('sans JavaScript, le graphique et le programme restent lisibles', async ({ browser }) => {
  const contexte = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexte.newPage();
  await page.goto(url);
  const bloc = page.locator('[data-simulateur="pas-de-temps"]');
  await expect(bloc.locator('.bilan')).toContainText('7,54 m');
  await expect(bloc.locator('path.calcul').first()).toBeAttached();
  await expect(bloc.locator('input:visible')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Le programme affiche' })).toHaveText('10.0 m');
  await contexte.close();
});

for (const width of [390, 1280]) {
  test(`simulateurs ouverts à ${width} px : rien ne déborde, accessibles`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    for (const bloc of await page.locator('[data-simulateur]').all()) {
      await bloc.locator('.prediction label').first().click();
      expect(await bloc.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).include('[data-simulateur]').include('.programme').analyze();
    expect(violations).toEqual([]);
  });
}
