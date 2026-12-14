import { expect, test } from '@playwright/test';

test('Le CV change de langue et propose un PDF dans chaque langue', async ({ page }) => {
  await page.goto('/');
  await page.locator('footer').getByRole('link', { name: 'CV', exact: true }).click();
  for (const [langue, titre] of [['fr', 'Responsable IA & ingénieur senior'], ['en', 'AI Lead & Senior Engineer']] as const) {
    if (langue === 'en') await page.locator('article nav a[lang="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.getByText(titre, { exact: true })).toBeVisible();
    await page.locator('summary').click();
    await expect(page.locator('details')).toContainText('ROS 2');
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const attente = page.waitForEvent('download');
    await page.locator('article a[download]').click();
    const fichier = await attente;
    expect(fichier.suggestedFilename()).toBe(`Thibaut-Deveraux-CV-${langue.toUpperCase()}.pdf`);
    expect(await fichier.failure()).toBeNull();
  }
});
