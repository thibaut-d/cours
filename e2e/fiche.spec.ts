import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const url = '/cours/6e/histoire/essai-publie/';

test('une leçon publiée ne porte pas la mention brouillon', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.fiche-brouillon')).toHaveCount(0);
});

test('le mot reste entier sous son image et le choix des couleurs persiste', async ({ page }) => {
  await page.goto(url);
  const choix = page.getByRole('checkbox', { name: 'Colorer les syllabes' });
  const carte = page.locator('#carte-1-3');
  const mot = carte.locator('.illustration-cadre + .notion .mot-cle');
  await expect(mot).toHaveText('estuaire');
  await expect(carte.locator('.phrase')).toHaveCount(1);
  await expect(carte).toHaveAttribute('data-texte', /^estuaire\./);
  const couleurs = () => mot.locator('.syllabe').evaluateAll(elements =>
    new Set(elements.map(e => getComputedStyle(e).color)).size);
  await expect(choix).toBeChecked();
  expect(await couleurs()).toBe(2);
  await choix.uncheck();
  await page.reload();
  await expect(choix).not.toBeChecked();
  expect(await couleurs()).toBe(1);
  await page.locator('html').evaluate(el => el.classList.add('dark'));
  expect(await couleurs()).toBe(1);
  await expect(mot).toHaveText('estuaire');
});

test('le sommaire mène à un exemple illustré, lisible sans ouvrir les détails', async ({ page }) => {
  await page.goto('/cours/en/superieur/essai/essai-bilingue/');
  await page.locator('#sommaire input').fill('claire');
  await page.getByRole('link', { name: /Which region is lighter/ }).click();
  const cas = page.locator('#exemple-carte-1-2');
  await expect(cas).toBeFocused();
  await expect(cas.getByRole('img')).toBeVisible();
  await expect(cas.locator('p.phrase')).toHaveCount(2);
  await expect(page.locator('#carte-1-2')).toHaveAttribute('data-texte', /Identify the brighter region/);
  await expect(cas.locator('a.agrandir, a[href]').first()).toBeVisible();
});

test('le sommaire filtre les cartes des deux langues et conserve les chapitres ouverts', async ({ page }) => {
  await page.goto('/cours/en/superieur/essai/essai-bilingue/');
  const plan = page.locator('#sommaire');
  const champ = plan.getByRole('searchbox');
  await champ.fill('premier chapitre');
  await expect(plan.locator('li:visible')).toHaveCount(2);
  await champ.fill('first chapter');
  await expect(plan.locator('li:visible')).toHaveCount(2);
  await champ.fill('DONNEES');
  await expect(plan.getByRole('link', { name: 'dataset' })).toBeVisible();
  await champ.fill('absent');
  await expect(plan.getByRole('status')).toHaveText('No matching cards.');
  await champ.fill('');
  await expect(plan.locator('details[open]')).toHaveCount(0);
  await plan.locator('summary').click();
  await champ.fill('corpus');
  await expect(plan.locator('li:visible')).toHaveCount(1);
  await champ.fill('');
  await expect(plan.locator('li:visible')).toHaveCount(2);
  await plan.getByRole('link', { name: 'dataset' }).click();
  await expect(page.locator('#fiche-dataset')).toBeFocused();
  await page.locator('.retour-plan').click();
  await expect(plan).toBeFocused();
});

test('sans JavaScript, le sommaire mène à la dernière carte au clavier', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(url);
  const plan = page.locator('#sommaire');
  await expect(plan.locator('input')).toBeHidden();
  await plan.locator('summary').last().press('Enter');
  await plan.locator('li a').last().press('Enter');
  await expect(page.locator('article.carte').last()).toBeInViewport();
  await page.close();
});

test('reprendre la lecture à la dernière carte du même cours', async ({ page }) => {
  await page.goto(url);
  const reprendre = page.getByRole('button', { name: 'Reprendre la lecture' });
  await expect(reprendre).toBeHidden();
  const derniere = page.locator('article.carte').last();
  await derniere.evaluate((carte) => carte.scrollIntoView({ behavior: 'instant' }));
  const id = await derniere.getAttribute('id');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cours:lecture:' + location.pathname))).toBe(id);

  await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
  await expect(page.getByRole('button', { name: 'Resume reading' })).toBeHidden();
  await page.goto(url);
  await reprendre.click();
  await expect(derniere).toBeFocused();
  await expect(derniere).toBeInViewport();
});

test('cartes, compteur, image générée', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('article.carte').first().locator('.compteur')).toHaveText(/^1 \/ \d+$/);
  await expect(page.getByText('Image générée').filter({ visible: true }).first()).toBeVisible();
  await expect(page.locator('article.carte').getByText('anthropologiquement')).toBeVisible();
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
});

for (const largeur of [320, 375, 390, 768, 1280])
  test(`pas de défilement horizontal à ${largeur}px`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

for (const largeur of [320, 390])
  test(`pas de défilement horizontal à ${largeur}px, réglages maximaux`, async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('cours-reglages', JSON.stringify({ taille: 'tres-grande', espacement: 'aere', fond: 'creme', vitesse: 1 })),
    );
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

test('typographie de lecture', async ({ page }) => {
  await page.goto(url);
  const p = page.locator('article.carte p.phrase').first();
  expect(parseFloat(await p.evaluate((e) => getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(20);
  expect(await p.evaluate((e) => getComputedStyle(e).textAlign)).not.toBe('justify');
  expect(await page.locator('main *').evaluateAll((es) => es.some((e) => getComputedStyle(e).fontStyle === 'italic'))).toBe(false);
  expect(await page.locator('.mot-cle').first().evaluate((e) => getComputedStyle(e).textTransform)).toBe('none');
});

test("notes de l'orateur jamais affichées", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByText('NOTE-ORATEUR-ESSAI')).toHaveCount(0); // présente dans le YAML d'essai
});

test('frise et questions', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('.frise li')).toHaveCount(4);
  const reponse = page.locator('.questions .reponse').first();
  await expect(reponse).toBeVisible();
  await page.getByRole('button', { name: 'Cacher les réponses' }).click();
  await expect(reponse).toBeHidden();
  await page.getByRole('button', { name: 'Voir la réponse' }).first().click();
  await expect(reponse).toBeVisible();
});

test('frise verticale même sur grand écran, pour ne pas couper les mots', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url);
  const hauts = await page.locator('.frise li').evaluateAll((lis) => lis.map((li) => li.getBoundingClientRect().top));
  for (let i = 1; i < hauts.length; i++) expect(hauts[i]).toBeGreaterThan(hauts[i - 1]!);
});

test('leçon en anglais', async ({ page }) => {
  await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

for (const largeur of [320, 390, 1280])
  test(`vue d'ensemble : aucun mot coupé à ${largeur}px`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
    const coupes = await page.locator('.vignette-legende span:last-child').evaluateAll((spans) =>
      spans.flatMap((span) => {
        const texte = span.firstChild;
        if (!texte || !texte.textContent) return [];
        const mots: string[] = [];
        // Un mot composé peut passer à la ligne après son trait d'union : on vérifie chaque partie.
        const re = /[^\s-]+-?/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(texte.textContent))) {
          const r = document.createRange();
          r.setStart(texte, m.index);
          r.setEnd(texte, m.index + m[0].length);
          if (r.getClientRects().length > 1) mots.push(m[0]);
        }
        return mots;
      }),
    );
    expect(coupes).toEqual([]);
  });

for (const largeur of [375, 390, 430])
  test(`vue d'ensemble : aucun mot coupé à ${largeur}px, réglages maximaux`, async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('cours-reglages', JSON.stringify({ taille: 'tres-grande', espacement: 'aere', fond: 'creme', vitesse: 1 })),
    );
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
    const coupes = await page.locator('.vignette-legende span:last-child').evaluateAll((spans) =>
      spans.flatMap((span) => {
        const texte = span.firstChild;
        if (!texte || !texte.textContent) return [];
        const mots: string[] = [];
        for (const m of texte.textContent.matchAll(/[^\s-]+-?/g)) {
          const r = document.createRange();
          r.setStart(texte, m.index!);
          r.setEnd(texte, m.index! + m[0].length);
          if (r.getClientRects().length > 1) mots.push(m[0]);
        }
        return mots;
      }),
    );
    expect(coupes).toEqual([]);
  });

test('en savoir plus : paragraphes, formule et liste', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
  const details = page.locator('details.en-savoir-plus').filter({ hasText: 'tf-idf' });
  await details.locator('summary').click();
  await expect(details.locator('.formule-detail').first()).toHaveText('tf-idf(t, d) = tf(t, d) × log(N / df(t))');
  await expect(details.locator('li')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const reglages of [null, { taille: 'tres-grande', espacement: 'aere', fond: 'creme', vitesse: 1 }])
  test(`en savoir plus : panneau, intertitre, termes et formule sans mot coupé à 320px${reglages ? ', réglages maximaux' : ''}`, async ({ page }) => {
    if (reglages) await page.addInitScript((r) => localStorage.setItem('cours-reglages', JSON.stringify(r)), reglages);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/cours/en/superieur/data-sciences/essai-anglais/');
    const details = page.locator('details.en-savoir-plus').filter({ hasText: 'tf-idf' });
    await details.locator('summary').click();
    const corps = details.locator('.esp-corps');
    await expect(corps).toBeVisible();
    const fonds = await corps.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(document.body).backgroundColor]);
    expect(fonds[0]).not.toBe(fonds[1]);
    await expect(details.locator('.esp-intertitre')).toHaveText('Example');
    await expect(details.locator('dt, .esp-terme').first()).toHaveText('tf(t, d)');
    const coupes = await details.locator('.formule-detail').evaluateAll((els) =>
      els.flatMap((el) => {
        const t = el.firstChild;
        if (!t || !t.textContent) return [];
        const mots: string[] = [];
        for (const m of t.textContent.matchAll(/S+/g)) {
          const r = document.createRange();
          r.setStart(t, m.index!);
          r.setEnd(t, m.index! + m[0].length);
          if (r.getClientRects().length > 1) mots.push(m[0]);
        }
        return mots;
      }),
    );
    expect(coupes).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

test('en savoir plus : image du détail après le premier paragraphe', async ({ page }) => {
  await page.goto(url);
  const details = page.locator('details.en-savoir-plus').filter({ hasText: 'Premier paragraphe du détail' });
  await details.locator('summary').click();
  const enfants = await details.locator('.esp-corps > *').evaluateAll((els) => els.map((e) => e.tagName + ':' + (e.textContent ?? '').trim().slice(0, 20)));
  expect(enfants[0]).toContain('Premier paragraphe');
  await expect(details.locator('.esp-corps img[alt="Schéma du détail"]')).toBeVisible();
  expect(enfants.findIndex((e) => e.startsWith('FIGURE'))).toBe(1);
});

test("étiquettes d'image qui se chevauchent : repères numérotés et légende, texte sinon", async ({ page }) => {
  const figure = page.locator('figure.illustration', { has: page.locator('.etiquette', { hasText: /^(Le Havre|1)$/ }) });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  await expect(figure.locator('.etiquette')).toHaveText(['1', '2']);
  await expect(figure.locator('.legende-image li')).toHaveText(['Le Havre', 'Rouen']);
  await expect(figure.locator('.legende-image')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(figure.locator('.etiquette')).toHaveText(['Le Havre', 'Rouen']);
  await expect(figure.locator('.legende-image')).toBeHidden();
  // La carte « abri » (étiquettes éloignées) garde ses textes même sur téléphone.
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.locator('.etiquette', { hasText: 'Haut' })).toBeVisible();
});

// Boutons d'export : diaporama, PDF (impression du diaporama), PowerPoint (fabriqué dans le navigateur, voir
// telechargements.spec.ts) ; on vérifie les adresses, la langue et la taille des cibles.
for (const cas of [
  { fiche: url, libelles: ['Diaporama', 'PDF', 'PowerPoint'], pptx: 'essai-publie.pptx' },
  { fiche: '/cours/superieur/essai/essai-bilingue/', libelles: ['Diaporama', 'PDF', 'PowerPoint'], pptx: 'essai-bilingue.pptx' },
  { fiche: '/cours/en/superieur/essai/essai-bilingue/', libelles: ['Slides', 'PDF', 'PowerPoint'], pptx: 'essai-bilingue-en.pptx' },
])
  test(`boutons diaporama, PDF, PowerPoint : ${cas.fiche}`, async ({ page }) => {
    await page.goto(cas.fiche);
    const liens = page.locator('.fiche-exports a');
    const pptx = page.locator('.fiche-exports button.telecharger-pptx');
    await expect(liens).toHaveText(cas.libelles.slice(0, 2));
    await expect(pptx).toHaveAccessibleName(cas.libelles[2]!);
    await expect(liens.nth(0)).toHaveAttribute('href', `${cas.fiche}diaporama/`);
    await expect(liens.nth(1)).toHaveAttribute('href', `${cas.fiche}diaporama/?imprimer`);
    for (const lien of await liens.all()) await expect(lien).not.toHaveAttribute('download');
    await expect(pptx).toHaveAttribute('data-donnees', `${cas.fiche}diaporama/diapositives.json`);
    await expect(pptx).toHaveAttribute('data-nom', cas.pptx);
    const cibles = page.locator('.fiche-exports .bouton');
    for (const boite of await cibles.evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect())))
      expect(Math.min(boite.width, boite.height)).toBeGreaterThanOrEqual(44);
    await liens.nth(0).click();
    await expect(page).toHaveURL(new RegExp(`${cas.fiche}diaporama/`));
  });

// Page de leçon aux couleurs du portail (étape 2) : cartes en cadres arrondis sur fond de carte, boutons
// d'export en boutons du portail (Diaporama principal, PDF et PowerPoint secondaires), texte des cartes en
// Luciole ; la leçon d'essai la plus complète (frise, mosaïque, questions, « en savoir plus », image
// agrandissable), en clair et en sombre.
for (const largeur of [390, 1280])
  for (const theme of ['light', 'dark'] as const)
    test(`leçon au modèle du portail à ${largeur}px, thème ${theme === 'dark' ? 'sombre' : 'clair'}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize({ width: largeur, height: 900 });
      await page.goto(url);
      if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/\bdark\b/);
      else await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
      await expect(page.locator('.frise')).toBeVisible();
      await expect(page.locator('.mosaique')).toBeVisible();
      await expect(page.locator('.questions')).toBeVisible();
      await expect(page.getByRole('link', { name: "Agrandir l'image" }).first()).toBeVisible();
      await expect(page.locator('button.telecharger-pptx')).toBeVisible();
      for (const resume of await page.locator('details.en-savoir-plus summary').all()) await resume.click();
      await expect(page.locator('.esp-corps').first()).toBeVisible();

      const mesures = await page.evaluate(() => {
        const st = (e: Element) => getComputedStyle(e);
        const fondPage = st(document.body).backgroundColor;
        const cadres = [...document.querySelectorAll('article.carte, .ensemble, section.questions')].map((e) => ({
          rayon: parseFloat(st(e).borderTopLeftRadius),
          fond: st(e).backgroundColor,
        }));
        const boutons = [...document.querySelectorAll('.fiche-exports .bouton')].map((e) => ({
          rayon: parseFloat(st(e).borderTopLeftRadius),
          haut: e.getBoundingClientRect().height,
          fond: st(e).backgroundColor,
        }));
        const polices = [...document.querySelectorAll('article.carte :is(.mot-cle, .phrase, .points li, .esp-corps p)')].map((e) => st(e).fontFamily);
        return { fondPage, cadres, boutons, polices };
      });
      expect(mesures.cadres.length).toBeGreaterThan(3);
      for (const c of mesures.cadres) {
        expect(c.rayon).toBeGreaterThanOrEqual(12);
        expect(c.fond).not.toBe(mesures.fondPage);
      }
      const [diaporama, pdf, pptx] = mesures.boutons;
      for (const b of mesures.boutons) expect(b.rayon).toBeGreaterThanOrEqual(b.haut / 2 - 1);
      expect(diaporama!.fond).toBe('rgb(27, 122, 69)'); // vert primaire du portail
      for (const b of [pdf!, pptx!]) expect(b.fond).not.toBe(diaporama!.fond);
      expect(mesures.polices.length).toBeGreaterThan(5);
      for (const p of mesures.polices) expect(p).toContain('Luciole');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
    });

test('visionneuse en thème sombre : Axe sans violation, focus du bouton Fermer visible', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.getByRole('link', { name: "Agrandir l'image" }).first().focus();
  await page.keyboard.press('Enter');
  const dialogue = page.getByRole('dialog', { name: 'Image agrandie' });
  await expect(dialogue).toBeVisible();
  const fermer = dialogue.getByRole('button', { name: 'Fermer' });
  await expect(fermer).toBeFocused();
  // Le contour de focus se distingue du fond de la visionneuse.
  const [contour, fond] = await fermer.evaluate((b) => [getComputedStyle(b).outlineColor, getComputedStyle(b.closest('dialog')!).backgroundColor]);
  expect(contour).not.toBe(fond);
  expect(contour).not.toBe('rgb(8, 9, 10)');
  expect(await new AxeBuilder({ page }).include('dialog[open]').analyze().then((r) => r.violations)).toEqual([]);
});
