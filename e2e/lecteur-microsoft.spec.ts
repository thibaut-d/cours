import { test, expect } from '@playwright/test';

test('lecture sans compte, texte libre, carte et chapitre', async ({ page }) => {
  const appels: string[] = [];
  await page.exposeFunction('lirePourEssai', (texte: string) => appels.push(texte));
  await page.addInitScript(() => {
    Object.assign(window, { ImmersiveReader: {
      launchAsync: (_jeton: string, _domaine: string, contenu: unknown) =>
        Reflect.get(window, 'lirePourEssai')(JSON.stringify(contenu)),
    } });
  });
  await page.route('**/api/lecture/reserver', route => {
    const { nombre, ...reste } = route.request().postDataJSON();
    expect(route.request().headers()['x-functions-key']).toBeUndefined();
    expect(nombre).toBeGreaterThan(0);
    expect(reste).toEqual({});
    return route.fulfill({ json: { domaine: 'essai', jeton: 'jeton' } });
  });
  const fiche = '/cours/6e/histoire/essai-publie/';
  await page.goto(fiche);
  await page.getByText('Coller un texte à lire').click();
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  await page.locator('#passage').fill('Un <texte> à écouter. Vers 10\u202f000\u00a0av.\u00a0J.-\u2060C., puis en 220 apr. J.-C.');
  await page.locator('#ouvrir').click();
  await expect.poll(() => appels[0]).toContain('Un <texte> à écouter.');
  expect(appels[0]).toContain('Vers 10 000 avant Jésus-Christ, puis en 220 après Jésus-Christ.');
  expect(appels[0]).toContain('text/plain');
  await page.goto(fiche);
  const carte = page.locator('article.carte').first();
  const ecouter = carte.getByRole('button', { name: 'Écouter', exact: true });
  await expect(carte.locator('.btn-ecouter')).toHaveCount(1);
  await ecouter.click();
  await expect.poll(() => appels.length).toBe(2);
  expect(appels[1]).toContain(await page.locator('article.carte').first().getAttribute('data-texte'));
  expect(appels[1]).toContain('En savoir plus');
  expect(appels[1]).toContain('Premier paragraphe');
  await expect(carte.locator('details.en-savoir-plus')).not.toHaveAttribute('open', '');
  await carte.locator('.en-savoir-plus summary').click();
  await ecouter.click();
  await expect.poll(() => appels.length).toBe(3);
  expect(appels[2]).toContain('Premier paragraphe du détail.');
  expect(appels[2]).toContain('Second paragraphe, après le schéma.');
  expect(appels[2]).not.toContain('Agrandir');
  await page.getByText('Écouter le chapitre').first().click();
  await expect.poll(() => appels.length).toBe(4);
  expect(appels[3]).toContain(await page.locator('.chapitre-titre').first().textContent());
  expect(appels[3]).toContain('Second paragraphe');
  await carte.locator('.en-savoir-plus summary').click();
  await ecouter.click();
  await expect.poll(() => appels.length).toBe(5);
  expect(appels[4]).toBe(appels[1]);
  expect(appels[2]).toBe(appels[1]);
  expect(appels[3]).toContain('Les premiers foyers');
  await page.goto('/cours/en/lecture/');
  await expect(page.locator('#passage')).toBeVisible();
});

test('quota ou panne, la voix du navigateur prend le relais et peut être arrêtée', async ({ page }) => {
  const lus: string[] = [];
  await page.exposeFunction('prononcer', (texte: string) => lus.push(texte));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: {
      cancel() {}, speak(voix: SpeechSynthesisUtterance) { Reflect.get(window, 'prononcer')(voix.text); },
    } });
  });
  let statut = 429;
  await page.route('**/api/lecture/reserver', route => {
    expect(route.request().postDataJSON()).toEqual({ nombre: 8 });
    return route.fulfill({ status: statut });
  });
  await page.goto('/cours/lecture/');
  await page.locator('#passage').fill('À demain');
  for (const code of [429, 503]) {
    statut = code;
    await page.locator('#ouvrir').click();
    await expect(page.getByText(/Lecture par le navigateur/)).toBeVisible();
    await expect.poll(() => lus.length).toBe(code === 429 ? 1 : 2);
    await page.getByRole('button', { name: 'Arrêter la lecture' }).click();
    await expect(page.locator('#ouvrir')).toHaveText('Ouvrir le lecteur');
  }
  expect(lus).toEqual(['À demain', 'À demain']);
});

test('la voix du navigateur lit et affiche les détails repliés des cartes et du chapitre', async ({ page }) => {
  await page.route('**/api/lecture/reserver', route => route.fulfill({ status: 429 }));
  await page.addInitScript(() => {
    const lus: string[] = [];
    Reflect.set(window, 'lus', lus);
    window.speechSynthesis.speak = voix => {
      lus.push(voix.text);
      if (!voix.text.includes('Second paragraphe')) setTimeout(() => voix.dispatchEvent(new Event('end')), 5);
    };
  });
  await page.goto('/cours/6e/histoire/essai-publie/');
  const carte = page.locator('article.carte').first();
  const fenetre = page.getByRole('dialog', { name: 'Lecture à voix haute' });
  for (const nom of ['Écouter', 'Écouter le chapitre']) {
    await page.evaluate(() => Reflect.set(window, 'debutLecture', Reflect.get(window, 'lus').length));
    await page.getByRole('button', { name: nom, exact: true }).first().click();
    await expect(fenetre.getByRole('heading', { name: 'En savoir plus' }).first()).toBeVisible();
    await expect(fenetre.locator('[aria-current]')).toContainText('Second paragraphe');
    const lus = await page.evaluate(() => Reflect.get(window, 'lus').slice(Reflect.get(window, 'debutLecture')));
    expect(lus.join(' ')).toMatch(/anthropologiquement.*En savoir plus.*Premier paragraphe.*Second paragraphe/);
    if (nom === 'Écouter') await fenetre.getByRole('button').click();
    else await page.keyboard.press('Escape');
    await expect(fenetre).toBeHidden();
    await expect(carte.locator('.en-savoir-plus')).not.toHaveAttribute('open', '');
  }
});
