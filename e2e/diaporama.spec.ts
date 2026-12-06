import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fiche = '/cours/6e/histoire/essai-publie/';
const url = `${fiche}diaporama/`;
const anglais = '/cours/en/superieur/essai/essai-bilingue/diaporama/';

// Tous les diaporamas du contenu d'essai, dont une leçon aux cartes longues (détails « suite », carte réduite).
const diaporamas = [
  url,
  '/cours/professeurs/intelligence-artificielle/essai-ia-professeurs/diaporama/',
  '/cours/college/svt/essai-svt-college/diaporama/',
  '/cours/superieur/essai/essai-bilingue/diaporama/',
  anglais,
  '/cours/en/superieur/data-sciences/essai-anglais/diaporama/',
];

const courante = (page: Page) => page.locator('section.diapositive.courante');

test.use({ viewport: { width: 1280, height: 720 } });

test('navigation au clavier, numéro dans l’adresse, Échap revient à la fiche', async ({ page }) => {
  await page.goto(url);
  const total = await page.locator('section.diapositive').count();
  expect(total).toBeGreaterThan(10);
  await expect(courante(page)).toHaveAttribute('data-numero', '1');
  await expect(page.locator('section.diapositive').filter({ visible: true })).toHaveCount(1);

  const etapes: [string, number][] = [
    ['ArrowRight', 2],
    ['PageDown', 3],
    [' ', 4],
    ['ArrowDown', 5],
    ['ArrowLeft', 4],
    ['PageUp', 3],
    ['ArrowUp', 2],
    ['End', total],
    ['ArrowRight', total],
    ['Home', 1],
    ['ArrowLeft', 1],
    ['ArrowRight', 2],
  ];
  for (const [touche, numero] of etapes) {
    await page.keyboard.press(touche === ' ' ? 'Space' : touche);
    await expect(courante(page)).toHaveAttribute('data-numero', String(numero));
  }
  await expect(page).toHaveURL(/#2$/);
  await expect(courante(page).locator('.numero-diapositive')).toHaveText(`2 / ${total}`);

  await page.reload();
  await expect(courante(page)).toHaveAttribute('data-numero', '2');

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(new RegExp(`${fiche}$`));
});

test('boutons précédente et suivante', async ({ page }) => {
  await page.goto(`${url}#3`);
  await page.getByRole('button', { name: 'Diapositive suivante' }).click();
  await expect(courante(page)).toHaveAttribute('data-numero', '4');
  await page.getByRole('button', { name: 'Diapositive précédente' }).click();
  await expect(courante(page)).toHaveAttribute('data-numero', '3');
});

test('diapositive mise à l’échelle de la fenêtre, 16:9', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(url);
  const boite = await courante(page).boundingBox();
  expect(Math.round(boite!.width)).toBe(1920);
  expect(Math.round(boite!.height)).toBe(1080);
});

test('les puces des listes de points sont affichées (le preflight de Tailwind est défait sous <main>)', async ({ page }) => {
  await page.goto(url);
  const puces = page.locator('.diapo-points > li');
  expect(await puces.count()).toBeGreaterThan(0);
  expect(await puces.first().evaluate((el) => getComputedStyle(el).listStyleType)).toBe('disc');
});

for (const adresse of diaporamas)
  test(`aucune diapositive ne déborde à 1280 × 720 : ${adresse}`, async ({ page }) => {
    await page.goto(adresse);
    // En impression, toutes les diapositives sont affichées à taille réelle (c'est aussi le rendu du PDF).
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.fonts.ready);
    const debordements = await page.locator('section.diapositive').evaluateAll((sections) =>
      sections.flatMap((s) => {
        const c = s.querySelector<HTMLElement>('.diapositive-contenu')!;
        const r = s.getBoundingClientRect();
        const ok = c.scrollHeight <= c.clientHeight && c.scrollWidth <= c.clientWidth && Math.round(r.width) === 1280 && Math.round(r.height) === 720;
        return ok ? [] : [`${s.dataset['numero']} (${s.dataset['type']}) : ${c.scrollWidth}×${c.scrollHeight}`];
      }),
    );
    expect(debordements).toEqual([]);
  });

test('les détails longs se répartissent sur plusieurs diapositives', async ({ page }) => {
  await page.goto(diaporamas[1]!);
  expect(await page.locator('section[data-type="detail"]').count()).toBeGreaterThanOrEqual(2);
  expect(await page.locator('section[data-type="suite-carte"]').count()).toBeGreaterThanOrEqual(1);
});

test("notes de l'orateur jamais affichées, ni à l'écran ni à l'impression", async ({ page }) => {
  await page.goto(url);
  const note = page.locator('aside.notes', { hasText: 'NOTE-ORATEUR-ESSAI' });
  await expect(note).toHaveCount(1);
  const numero = await note.evaluate((n) => n.closest('section')!.dataset['numero']);
  await page.goto(`${url}#${numero}`);
  await expect(courante(page)).toHaveAttribute('data-numero', numero!);
  await expect(note).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(note).toBeHidden();
  await expect(page.getByText('NOTE-ORATEUR-ESSAI')).toBeHidden();
});

test('impression : toutes les diapositives, une par page', async ({ page }) => {
  await page.goto(url);
  await page.emulateMedia({ media: 'print' });
  const total = await page.locator('section.diapositive').count();
  await expect(page.locator('section.diapositive').filter({ visible: true })).toHaveCount(total);
  expect(await page.locator('section.diapositive').first().evaluate((s) => getComputedStyle(s).breakAfter)).toBe('page');
  await expect(page.locator('.commandes-diaporama')).toBeHidden();
  // Mise en page imprimée : le document a exactement la largeur d'une page et chaque diapositive l'occupe
  // entière depuis le bord gauche ; sinon Chromium réduit tout le PDF pour le faire tenir.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
  const boites = await page.locator('section.diapositive').evaluateAll((sections) =>
    sections.map((s) => {
      const r = s.getBoundingClientRect();
      return { x: Math.round(r.x), largeur: Math.round(r.width) };
    }),
  );
  expect(boites.filter((b) => b.x !== 0 || b.largeur !== 1280)).toEqual([]);
});

test('sans JavaScript : les diapositives empilées, lisibles', async ({ browser }) => {
  const contexte = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 } });
  const page = await contexte.newPage();
  await page.goto(url);
  const total = await page.locator('section.diapositive').count();
  await expect(page.locator('section.diapositive').filter({ visible: true })).toHaveCount(total);
  await expect(page.getByRole('link', { name: 'Revenir à la fiche' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Diapositive suivante' })).toBeHidden();
  // À 1280 px, la diapositive occupe toute la largeur (pas réduite à la colonne de lecture de la fiche).
  const boite = await page.locator('section.diapositive').first().boundingBox();
  expect(Math.round(boite!.x)).toBe(0);
  expect(Math.round(boite!.width)).toBe(1280);
  // Plus étroit : le bord gauche reste atteignable (la page défile, rien ne part à gauche de l'écran).
  await page.setViewportSize({ width: 1000, height: 720 });
  expect(Math.round((await page.locator('section.diapositive').first().boundingBox())!.x)).toBeGreaterThanOrEqual(0);
  await contexte.close();
});

test('images nettes en projection 1080p : pas agrandies au-delà de leur taille réelle', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  const numero = await page.goto(url).then(() =>
    page.locator('section.diapositive[data-type="carte"]').filter({ has: page.locator('.diapo-image img') }).first().getAttribute('data-numero'),
  );
  await page.goto(`${url}#${numero}`);
  const img = courante(page).locator('.diapo-image img');
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  const { naturelle, affichee } = await img.evaluate((i: HTMLImageElement) => ({ naturelle: i.naturalWidth, affichee: i.getBoundingClientRect().width }));
  expect(naturelle).toBeGreaterThanOrEqual(affichee);
});

test('une carte aux points vides n’affiche pas « 0 »', async ({ page }) => {
  await page.goto(diaporamas[1]!);
  const blocs = page.locator('section[data-type="carte"]').filter({ has: page.locator('h3', { hasText: /^modèle$/ }) }).locator('.diapo-blocs');
  await expect(blocs).toHaveCount(1);
  expect((await blocs.textContent())!.trim()).toMatch(/^Un modèle prédit la suite d.un texte\.$/);
});

test('en anglais : adresse anglaise, libellés anglais', async ({ page }) => {
  await page.goto(anglais);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle(/Slides/);
  await page.keyboard.press('ArrowRight');
  await expect(courante(page)).toContainText('Chapter 1');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/cours\/en\/superieur\/essai\/essai-bilingue\/$/);
});

test('pas de diaporama français pour une leçon anglaise seule', async ({ page }) => {
  const reponse = await page.goto('/cours/superieur/data-sciences/essai-anglais/diaporama/');
  expect(reponse?.status()).toBe(404);
});

for (const [adresse, numero] of [
  [url, 1],
  [url, 6],
  [url, 9],
  [diaporamas[1]!, 4],
  [anglais, 1],
] as const)
  test(`axe sans violation : ${adresse}#${numero}`, async ({ page }) => {
    await page.goto(`${adresse}#${numero}`);
    await expect(courante(page)).toHaveAttribute('data-numero', String(numero));
    expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
  });

test("l'image d'une question n'apparaît qu'avec sa réponse", async ({ page }) => {
  await page.goto(diaporamas[1]!);
  await expect(page.locator('section[data-type="question"] img')).toHaveCount(0);
  await expect(page.locator('section[data-type="reponse"] img')).toHaveCount(1);
});

test('étiquettes : le plan décide (repères numérotés ou textes), le script de la fiche ne s’en mêle pas', async ({ page }) => {
  await page.goto(url);
  const estuaire = page.locator('section.diapositive[data-type="carte"]', { has: page.locator('.diapo-mot-cle', { hasText: 'estuaire' }) });
  const abri = page.locator('section.diapositive[data-type="carte"]', { has: page.locator('.diapo-mot-cle', { hasText: 'abri' }) });
  for (const taille of [{ width: 1280, height: 720 }, { width: 390, height: 800 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(taille);
    // Étiquettes proches à la taille de l'image sur la diapositive : repères et légende, quelle que soit la fenêtre.
    await expect(estuaire.locator('.etiquette')).toHaveText(['1', '2']);
    await expect(estuaire.locator('.legende-image li')).toHaveText(['Le Havre', 'Rouen']);
    await expect(abri.locator('.etiquette')).toHaveText(['Haut', 'Bas']);
  }
  expect(await page.locator('section.diapositive figure.etiquettes-auto').count()).toBe(0);
});

test('détail au premier bloc court : image à droite du texte', async ({ page }) => {
  await page.goto(url);
  // En impression, toutes les diapositives sont affichées à taille réelle.
  await page.emulateMedia({ media: 'print' });
  const detail = page.locator('section.diapositive[data-type="detail"]', { has: page.locator('.diapo-mot-cle', { hasText: 'anthropologiquement' }) }).first();
  const texte = await detail.locator('.diapo-cote > .diapo-blocs').boundingBox();
  const image = await detail.locator('.diapo-cote img').boundingBox();
  expect(texte && image && image.x >= texte.x + texte.width).toBe(true);
  expect(image!.width).toBeLessThanOrEqual(0.45 * (1280 - 2 * 56) + 1);
});
