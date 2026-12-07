import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const url = '/cours/6e/francais/essai-francais/';

test('phrase analysée : cadres nommés, sous-groupes dans le groupe sujet', async ({ page }) => {
  await page.goto(url);
  const phrase = page.locator('.phrase-analysee').first();
  await expect(phrase).toBeVisible();
  const sujet = phrase.locator('.groupe-sujet');
  await expect(sujet.locator('> .groupe-etiquette .etiquette-complete')).toHaveText('sujet');
  await expect(phrase.locator('.groupe-verbe > .groupe-etiquette .etiquette-complete')).toHaveText('verbe');
  await expect(sujet.locator('.groupe-classe > .groupe-etiquette .etiquette-complete')).toHaveText(['déterminant', 'adjectif', 'nom']);
  await expect(phrase.locator('.groupe-circonstanciel > .groupe-etiquette .etiquette-complete')).toHaveText('complément circonstanciel de lieu');
  // Le cadre circonstanciel est en tirets (on peut le déplacer ou l'enlever) ; le verbe, en trait épais.
  expect(await phrase.locator('.groupe-circonstanciel > .groupe-texte').evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe('dashed');
  const epaisseur = (sel: string) => phrase.locator(`${sel} > .groupe-texte`).first().evaluate((e) => parseFloat(getComputedStyle(e).borderTopWidth));
  expect(await epaisseur('.groupe-verbe')).toBeGreaterThan(await epaisseur('.groupe-sujet'));
  // L'écoute lit la phrase sans crochets ni étiquettes.
  const texte = await page.locator('article.carte').first().getAttribute('data-texte');
  expect(texte).toContain('Le petit chat dort sur le lit.');
  expect(texte).not.toContain('[');
  // La réponse d'une question porte aussi sa phrase analysée.
  await expect(page.locator('.reponse .phrase-analysee .groupe-sujet')).toHaveText(/Le chat/);
});

test('phrase analysée : à 320 px en très grande taille, pas de défilement horizontal, étiquette courte', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(url);
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('radio', { name: 'Très grande' }).check();
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const cc = page.locator('.phrase-analysee').first().locator('.groupe-circonstanciel > .groupe-etiquette');
  await expect(cc.locator('.etiquette-courte')).toBeVisible();
  await expect(cc.locator('.etiquette-complete')).toBeHidden();
});

for (const theme of ['light', 'dark'] as const)
  test(`phrase analysée : contrastes, thème ${theme === 'dark' ? 'sombre' : 'clair'}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(url);
    if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    const violations = await new AxeBuilder({ page }).include('.phrase-analysee').analyze().then((r) => r.violations);
    expect(violations).toEqual([]);
  });
