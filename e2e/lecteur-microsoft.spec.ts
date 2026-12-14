import { test, expect } from '@playwright/test';

test('lecture privée, texte libre, carte et chapitre', async ({ page }) => {
  const appels: string[] = [];
  await page.exposeFunction('lirePourEssai', (texte: string) => appels.push(texte));
  await page.addInitScript(() => {
    Object.assign(window, { ImmersiveReader: {
      launchAsync: (_jeton: string, _domaine: string, contenu: unknown) =>
        Reflect.get(window, 'lirePourEssai')(JSON.stringify(contenu)),
    } });
  });
  await page.route('**/api/lecture', route => {
    const requete = route.request();
    expect(requete.postData()).toBeNull();
    if (requete.headers()['x-functions-key'] !== 'essai') return route.fulfill({ status: 401 });
    return route.fulfill({ json: { billet: 'temporaire', expiration: Date.now() + 120000 } });
  });
  await page.route('**/api/lecture/reserver', route => {
    const { nombre, billet, ...reste } = route.request().postDataJSON();
    expect(billet).toBe('temporaire');
    expect(nombre).toBeGreaterThan(0);
    expect(reste).toEqual({});
    return route.fulfill({ json: { domaine: 'essai', jeton: 'jeton' } });
  });
  const fiche = '/cours/6e/histoire/essai-publie/';
  await page.goto(fiche);
  await expect(page.getByText('Lecture immersive', { exact: true })).toHaveCount(0);
  await page.getByText('Lecteur immersif Microsoft').click();
  await page.locator('#code').fill('refus');
  await page.locator('#acces-lecture button').click();
  await expect(page.getByText('Vérifie ton code.')).toBeVisible();
  await page.locator('#code').fill('essai');
  await page.locator('#acces-lecture button').click();
  await page.locator('#passage').fill('Un <texte> à écouter.');
  await page.locator('#ouvrir').click();
  await expect.poll(() => appels[0]).toContain('Un <texte> à écouter.');
  expect(appels[0]).toContain('text/plain');
  await page.goto(fiche);
  await page.getByText('Lecture immersive', { exact: true }).first().click();
  await expect.poll(() => appels.length).toBe(2);
  expect(appels[1]).toContain(await page.locator('article.carte').first().getAttribute('data-texte'));
  await page.getByText('Lire le chapitre avec Microsoft').first().click();
  await expect.poll(() => appels.length).toBe(3);
  expect(appels[2]).toContain(await page.locator('.chapitre-titre').first().textContent());
  await page.goto('/cours/en/lecture/');
  await page.locator('#quitter').click();
  await expect(page.locator('#code')).toBeVisible();
  await page.goto(fiche);
  await expect(page.getByText('Lecture immersive', { exact: true })).toHaveCount(0);
});

test('quota ou panne, la voix du navigateur prend le relais et peut être arrêtée', async ({ page }) => {
  const lus: string[] = [];
  await page.exposeFunction('prononcer', (texte: string) => lus.push(texte));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: {
      cancel() {}, speak(voix: SpeechSynthesisUtterance) { Reflect.get(window, 'prononcer')(voix.text); },
    } });
  });
  await page.route('**/api/lecture', route => route.fulfill({ json: { billet: 'essai', expiration: Date.now() + 120000 } }));
  let statut = 429;
  await page.route('**/api/lecture/reserver', route => {
    expect(route.request().postDataJSON()).toEqual({ billet: 'essai', nombre: 8 });
    return route.fulfill({ status: statut });
  });
  await page.goto('/cours/lecture/');
  await page.locator('#code').fill('essai');
  await page.locator('#acces-lecture button').click();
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
