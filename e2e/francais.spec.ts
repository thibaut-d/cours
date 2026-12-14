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

// Bloc « S'entraîner » : exercices interactifs repliés en fin de fiche. Rien n'est enregistré.
const ouvrirExercices = async (page: import('@playwright/test').Page) => {
  const bloc = page.locator('details.exercices').first();
  await bloc.locator('summary').click();
  await expect(bloc).toHaveAttribute('open', '');
  return bloc;
};

test('exercices : le bloc « S\'entraîner (n) » est replié, montré par le script', async ({ page }) => {
  await page.goto(url);
  const bloc = page.locator('details.exercices');
  await expect(bloc).toHaveCount(1);
  await expect(page.locator('.carte .exercices')).toHaveCount(0);
  await expect(page.locator('.chapitre + details.exercices-fin')).toBeVisible();
  await expect(bloc).toBeVisible();
  await expect(bloc.locator('summary')).toHaveText("S'entraîner (4)");
  await expect(bloc.locator('.exo').first()).toBeHidden();
});

test('exercices : chaque série garde sa propre remise à zéro dans le volet commun', async ({ page }) => {
  await page.goto(url);
  const bloc = await ouvrirExercices(page);
  await expect(bloc.locator('.exo-corps')).toHaveCount(2);
  const champ = bloc.locator('.exo-champ');
  await champ.fill('chantons');
  const boutons = bloc.getByRole('button', { name: 'Recommencer' });
  await boutons.first().click();
  await expect(champ).toHaveValue('chantons');
  await boutons.last().click();
  await expect(champ).toHaveValue('');
  await expect(page.locator('.notion-picto .mot-cle')).toHaveText('le groupe sujet');
  await expect(page.locator('.vignette-illustree .syllabe')).toHaveText(['le', 'groupe', 'su', 'jet']);
});

test('exercices : sans JavaScript, le bloc n\'apparaît pas', async ({ browser }) => {
  const contexte = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexte.newPage();
  await page.goto(url);
  await expect(page.locator('details.exercices')).toHaveCount(1);
  await expect(page.locator('details.exercices')).toBeHidden();
  await contexte.close();
});

test('exercices : toucher faux montre l\'indice, toucher juste dit « Juste ! »', async ({ page }) => {
  await page.goto(url);
  // Le défilement vers l’exercice peut enregistrer la dernière carte lue.
  const stockageHorsMarquePage = () => page.evaluate(() => Object.fromEntries(
    Object.entries(localStorage).filter(([cle]) => cle !== `cours:lecture:${location.pathname}`),
  ));
  const avant = await stockageHorsMarquePage();
  const bloc = await ouvrirExercices(page);
  const item = bloc.locator('.exo').nth(0);
  await item.getByRole('button', { name: 'aboie' }).click();
  const retour = item.locator('.exo-retour');
  await expect(retour).toHaveAttribute('aria-live', 'polite');
  await expect(retour).toContainText('Pas encore.');
  await expect(retour).toContainText('Qui aboie ?');
  await expect(retour.locator('svg')).toHaveCount(1);
  await expect(item.locator('.exo-voir')).toBeHidden();
  await item.getByRole('button', { name: 'Le chien' }).click();
  await expect(retour).toContainText('Juste !');
  await expect(retour).toContainText("C'est le chien qui aboie.");
  await expect(item.getByRole('button', { name: 'Le chien' })).toHaveAttribute('aria-pressed', 'true');
  expect(await stockageHorsMarquePage()).toEqual(avant);
});

test('exercices : deux bons boutons et un mot en double', async ({ page }) => {
  await page.goto(url);
  const bloc = await ouvrirExercices(page);
  const item = bloc.locator('.exo').nth(3);
  const chats = item.getByRole('button', { name: 'chat' });
  await expect(chats).toHaveCount(2);
  await item.getByRole('button', { name: 'mange' }).click();
  await expect(item.getByRole('button', { name: 'mange' })).toHaveAttribute('aria-pressed', 'true');
  await expect(item.locator('.exo-retour')).not.toContainText('Juste !');
  await chats.nth(1).click();
  await expect(item.locator('.exo-retour')).toContainText('Pas encore.');
  await expect(item.getByRole('button', { name: 'mange' })).toHaveAttribute('aria-pressed', 'true');
  await item.getByRole('button', { name: 'dort' }).click();
  await expect(item.locator('.exo-retour')).toContainText('Juste !');
});

test('exercices : choisir, deux erreurs puis « Voir la réponse », puis Recommencer', async ({ page }) => {
  await page.goto(url);
  const bloc = await ouvrirExercices(page);
  const item = bloc.locator('.exo').nth(1);
  await item.getByRole('button', { name: 'chantez' }).click();
  await expect(item.locator('.exo-retour')).toContainText('Avec « nous », le verbe finit par -ons.');
  await expect(item.locator('.exo-voir')).toBeHidden();
  await item.getByRole('button', { name: 'chantez' }).click();
  await expect(item.locator('.exo-voir')).toBeVisible();
  await item.locator('.exo-voir').click();
  await expect(item.locator('.exo-reponse')).toBeVisible();
  await expect(item.locator('.exo-reponse')).toContainText('chantons');
  await bloc.getByRole('button', { name: 'Recommencer' }).first().click();
  await expect(item.locator('.exo-reponse')).toBeHidden();
  await expect(item.locator('.exo-voir')).toBeHidden();
  await expect(item.locator('.exo-retour')).toBeEmpty();
  await item.getByRole('button', { name: 'chantons' }).click();
  await expect(item.locator('.exo-retour')).toContainText('Juste !');
  await expect(item.locator('.exo-phrase')).toContainText('Nous chantons une chanson.');
});

test('exercices : écrire au clavier, validé par Entrée', async ({ page }) => {
  await page.goto(url);
  const bloc = await ouvrirExercices(page);
  const item = bloc.locator('.exo').nth(2);
  const champ = item.locator('input.exo-champ');
  await champ.focus();
  await page.keyboard.type('chantont');
  await page.keyboard.press('Enter');
  await expect(item.locator('.exo-retour')).toContainText('Pas encore.');
  await champ.fill('');
  await page.keyboard.type('Chantons');
  await page.keyboard.press('Enter');
  await expect(item.locator('.exo-retour')).toContainText('Juste !');
});

test('exercices : à 320 px en très grande taille, pas de défilement horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(url);
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('radio', { name: 'Très grande' }).check();
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  const bloc = await ouvrirExercices(page);
  await bloc.locator('.exo').nth(0).getByRole('button', { name: 'aboie' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const champ = bloc.locator('.exo-champ').first();
  const limite = await champ.evaluate(e => e.getBoundingClientRect().right);
  expect(limite).toBeLessThanOrEqual(320);
  const hauteur = await bloc.locator('.exo-mot').first().evaluate((e) => e.getBoundingClientRect().height);
  expect(hauteur).toBeGreaterThanOrEqual(48);
});

for (const theme of ['light', 'dark'] as const)
  test(`exercices : contrastes et accessibilité, thème ${theme === 'dark' ? 'sombre' : 'clair'}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(url);
    const bloc = await ouvrirExercices(page);
    await bloc.locator('.exo').nth(0).getByRole('button', { name: 'aboie' }).click();
    await bloc.locator('.exo').nth(1).getByRole('button', { name: 'chantons' }).click();
    const violations = await new AxeBuilder({ page }).include('details.exercices').analyze().then((r) => r.violations);
    expect(violations).toEqual([]);
  });
