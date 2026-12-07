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
  // Dans l'en-tête du portail : lien d'évitement, logo, puis le sélecteur.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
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

test('accueil anglais : titre, intitulés des filtres, mention « in French » ; accueil français : « en anglais »', async ({ page }) => {
  await page.goto('/cours/en/');
  await expect(page.locator('h1')).toHaveText('Courses');
  await expect(page.getByRole('group', { name: 'Audience' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Subject' })).toBeVisible();
  const tuile6e = page.locator('li[data-public="6e"]').filter({ hasText: 'Leçon d\'essai publiée' });
  await expect(tuile6e).toContainText('in French');

  await page.goto('/cours/');
  const tuileAnglaise = page.locator('li').filter({ hasText: 'Sample lesson in English' });
  await expect(tuileAnglaise).toContainText('en anglais');
});

test('fiche bilingue : FR puis EN, la langue de la page suit', async ({ page }) => {
  await page.goto('/cours/en/superieur/essai/essai-bilingue/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await selecteur(page, 'Language').getByRole('link', { name: 'FR' }).click();
  await expect(page).toHaveURL(/\/cours\/superieur\/essai\/essai-bilingue\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).toHaveText("Leçon d'essai bilingue");
  await selecteur(page, 'Langue').getByRole('link', { name: 'EN' }).click();
  await expect(page).toHaveURL(/\/cours\/en\/superieur\/essai\/essai-bilingue\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('ancienne adresse française d’une leçon anglaise seule : redirection vers la page anglaise', async ({ page }) => {
  await page.goto('/cours/superieur/data-sciences/essai-anglais/');
  await expect(page).toHaveURL(/\/cours\/en\/superieur\/data-sciences\/essai-anglais\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  // La page de redirection elle-même (JavaScript coupé : la balise meta ne suit pas de script).
  const reponse = await page.request.get('/cours/superieur/data-sciences/essai-anglais/');
  const html = await reponse.text();
  expect(html).toMatch(/<link rel="canonical" href="[^"]*\/cours\/en\/superieur\/data-sciences\/essai-anglais\/"/);
});

test('accueil anglais : filtre par public, bouton « Higher education » pressé', async ({ page }) => {
  await page.goto('/cours/en/?public=superieur');
  await expect(page.getByRole('group', { name: 'Audience' }).getByRole('button', { name: 'Higher education', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const visibles = page.locator('.grille-lecons > li:visible');
  await expect(visibles.first()).toBeVisible();
  for (const li of await visibles.all()) await expect(li).toHaveAttribute('data-public', 'superieur');
  await expect(page.locator('li[data-public="6e"]:visible')).toHaveCount(0);
});

test('axe : accueil anglais et fiche bilingue française', async ({ page }) => {
  await page.goto('/cours/en/');
  await axeSansViolation(page);
  await page.goto('/cours/superieur/essai/essai-bilingue/');
  await axeSansViolation(page);
});

test('lien « English version » : visible, mène à l’accueil anglais, cible >= 44 px', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cours-langue', 'en'));
  await page.goto('/cours/');
  const lien = page.locator('.version-autre a');
  await expect(lien).toBeVisible();
  await expect(lien).toHaveAttribute('href', '/cours/en/');
  expect((await lien.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test("accueil anglais : aucun filtre n'écrit « Collège » (faux ami), les cycles sont traduits", async ({ page }) => {
  await page.goto('/cours/en/');
  const boutons = (await page.locator('.filtre[data-filtre="public"]').allTextContents()).map((t) => t.trim());
  expect(boutons).toContain('Middle school');
  expect(boutons).toContain('6e (France)');
  expect(boutons.join(' ')).not.toMatch(/Coll[èe]ge/);
});

for (const [adresse, libelle] of [
  ['/cours/6e/histoire/essai-publie/', 'Aller au contenu'],
  ['/cours/en/superieur/essai/essai-bilingue/', 'Skip to content'],
] as const)
  test(`lien d’évitement « ${libelle} » : premier Tab, visible au focus, mène au contenu`, async ({ page }) => {
    await page.goto(adresse);
    const lien = page.getByRole('link', { name: libelle });
    expect((await lien.boundingBox())!.y).toBeLessThan(0);
    await page.keyboard.press('Tab');
    await expect(lien).toBeFocused();
    const box = (await lien.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(await lien.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#contenu$/);
    await expect(page.locator('main#contenu')).toBeFocused();
    await axeSansViolation(page);
  });

test('réglage « aéré » : le texte des cartes s’écarte, pas les tuiles, pastilles ni boutons', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cours-reglages', JSON.stringify({ taille: 'normale', espacement: 'aere', fond: 'creme', vitesse: 1 })));
  await page.goto('/cours/');
  const espace = (sel: string) => page.locator(sel).first().evaluate((el) => parseFloat(getComputedStyle(el).letterSpacing) || 0);
  expect(await espace('.tuile-titre')).toBe(0);
  expect(await espace('.tuile-etiquette')).toBe(0);
  expect(await espace('.filtre')).toBe(0);
  // Page de leçon connue (un clic sur une tuile laissait parfois lire l'accueil avant la navigation).
  await page.goto('/cours/6e/histoire/essai-publie/');
  await page.locator('.fiche-exports .bouton').first().waitFor();
  expect(await espace('.fiche-exports .bouton')).toBe(0);
  // L'espacement en em est calculé sur <main>, puis hérité en pixels par le texte des cartes.
  const taille = await page.locator('main').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(await espace('article.carte p')).toBeCloseTo(0.12 * taille, 1);
});
