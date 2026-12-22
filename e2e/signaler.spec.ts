import { expect, test, type Page, type Route } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fiche = '/cours/6e/histoire/essai-publie/';
const anglais = '/cours/en/superieur/essai/essai-bilingue/';
const service = '**/retours/envoyer';

type Envoi = Record<string, string>;

/** Simule le service : garde les corps reçus et répond avec `reponse`. */
async function simuler(page: Page, reponse: (route: Route) => Promise<void> | void = (route) => route.fulfill({ status: 204 })) {
  const envois: Envoi[] = [];
  await page.route(service, async (route) => {
    envois.push(Object.fromEntries(new URLSearchParams(route.request().postData() ?? '')));
    await reponse(route);
  });
  return envois;
}

const boutonDeCarte = (page: Page, carte: string) => page.locator(`button.signaler[data-carte="${carte}"]`);
const formulaire = (page: Page) => page.locator('form#signalement');
const etat = (page: Page) => page.locator('#signalement-zone [role=status]');

test('un signalement part avec sa carte', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-3').click();
  await formulaire(page).getByRole('radio', { name: 'Il y a une erreur' }).check();
  await formulaire(page).getByRole('textbox').fill('Un retour');
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  await expect(formulaire(page)).toBeHidden();
  expect(envois).toEqual([
    { lecon: '6e/histoire/essai-publie', langue: 'fr', carte: 'carte-1-3', mot: 'estuaire', type: 'erreur', texte: 'Un retour', site: '' },
  ]);
});

test('le formulaire dit qui lit le message et combien de temps il est gardé', async ({ page }) => {
  for (const [adresse, phrase] of [
    [fiche, /lu par l'auteur du site et ses outils d'IA, puis effacé au bout d'un an environ/],
    [anglais, /site's author and their AI tools read it, then it is deleted after about a year/],
  ] as const) {
    await page.goto(adresse);
    await page.locator('button.signaler').first().click();
    await expect(formulaire(page).getByText(phrase)).toBeVisible();
    await expect(formulaire(page).getByRole('textbox')).toHaveAccessibleDescription(phrase);
  }
});

test('sans texte, un choix suffit', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-2').click();
  await formulaire(page).getByRole('radio', { name: "Je n'ai pas compris" }).check();
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  expect(envois).toHaveLength(1);
  expect(envois[0]).toMatchObject({ type: 'pas-compris', texte: '', carte: 'carte-1-2', mot: 'abri' });
});

test('« Autre » demande un texte', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-2').click();
  const champ = formulaire(page).getByRole('textbox');
  await expect(formulaire(page).getByText('Tu peux préciser (facultatif)')).toBeVisible();
  await formulaire(page).getByRole('radio', { name: 'Autre' }).check();
  await expect(formulaire(page).getByText('Explique en quelques mots')).toBeVisible();
  await champ.fill('   ');
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(champ).toHaveAttribute('aria-invalid', 'true');
  await expect(champ).toBeFocused();
  expect(await champ.evaluate((el: HTMLTextAreaElement) => el.validity.valid)).toBe(false);
  expect(envois).toHaveLength(0);
  await champ.fill('Je ne comprends pas la phrase');
  await expect(champ).not.toHaveAttribute('aria-invalid', 'true');
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  expect(envois).toHaveLength(1);
  expect(envois[0]).toMatchObject({ type: 'autre', texte: 'Je ne comprends pas la phrase' });
});

test("un double clic n'envoie qu'une fois", async ({ page }) => {
  let ouvrir!: () => void;
  const porte = new Promise<void>((resolve) => (ouvrir = resolve));
  const envois = await simuler(page, async (route) => {
    await porte;
    await route.fulfill({ status: 204 });
  });
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-3').click();
  await formulaire(page).getByRole('radio', { name: "Je n'ai pas compris" }).check();
  const envoyer = formulaire(page).getByRole('button', { name: 'Envoyer' });
  await envoyer.dblclick();
  await expect(envoyer).toBeDisabled();
  expect(envois).toHaveLength(1);
  ouvrir();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  expect(envois).toHaveLength(1);
});

test('un échec garde le texte', async ({ page }) => {
  await page.clock.install();
  let sans_reponse = false;
  const envois = await simuler(page, (route) => {
    if (sans_reponse) return new Promise<void>(() => {}); // la connexion ne répond jamais
    return route.fulfill({ status: 503 });
  });
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-3').click();
  await formulaire(page).getByRole('radio', { name: 'Il y a une erreur' }).check();
  await formulaire(page).getByRole('textbox').fill('Mon texte gardé');
  const envoyer = formulaire(page).getByRole('button', { name: 'Envoyer' });
  const echec = "L'envoi n'a pas marché. Ton texte est gardé, réessaie plus tard.";

  await envoyer.click();
  await expect(etat(page)).toHaveText(echec);
  await expect(formulaire(page).getByRole('textbox')).toHaveValue('Mon texte gardé');
  await expect(envoyer).toBeEnabled();

  sans_reponse = true;
  await envoyer.click();
  await expect(envoyer).toBeDisabled();
  await expect(etat(page)).toHaveText('');
  await page.clock.fastForward(10_000);
  await expect(etat(page)).toHaveText(echec);
  await expect(formulaire(page).getByRole('textbox')).toHaveValue('Mon texte gardé');
  await expect(formulaire(page).getByRole('radio', { name: 'Il y a une erreur' })).toBeChecked();
  await expect(envoyer).toBeEnabled();
  expect(envois).toHaveLength(2);
});

test('au clavier', async ({ page }) => {
  await page.goto(fiche);
  const bouton = boutonDeCarte(page, 'carte-1-3');
  await bouton.focus();
  await page.keyboard.press('Enter');
  await expect(formulaire(page)).toBeVisible();
  await expect(formulaire(page).getByRole('radio').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(formulaire(page)).toBeHidden();
  await expect(bouton).toBeFocused();
});

test('le formulaire passe sous la carte choisie et garde son texte', async ({ page }) => {
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-2').click();
  await formulaire(page).getByRole('textbox').fill('Brouillon');
  await boutonDeCarte(page, 'carte-1-3').click();
  expect(await page.locator('#carte-1-3 + #signalement-zone').count()).toBe(1);
  await expect(formulaire(page).getByRole('textbox')).toHaveValue('Brouillon');
  await expect(formulaire(page).getByRole('radio').first()).toBeFocused();
  await formulaire(page).getByRole('button', { name: 'Annuler' }).click();
  await expect(formulaire(page)).toBeHidden();
  await expect(boutonDeCarte(page, 'carte-1-3')).toBeFocused();
  await boutonDeCarte(page, 'carte-1-3').click();
  await expect(formulaire(page).getByRole('textbox')).toHaveValue('');
});

test('le nom du bouton dit la carte', async ({ page }) => {
  await page.goto(fiche);
  await expect(page.getByRole('button', { name: 'Signaler : estuaire' })).toBeVisible();
});

test('en anglais', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(anglais);
  const bouton = page.locator('button.signaler').first();
  await expect(bouton).toHaveText('Report');
  await expect(bouton).toHaveAccessibleName('Report : dataset');
  await bouton.click();
  await formulaire(page).getByRole('radio', { name: 'There is a mistake' }).check();
  await formulaire(page).getByRole('button', { name: 'Send' }).click();
  await expect(etat(page)).toHaveText('Thank you, it has been sent.');
  expect(envois).toHaveLength(1);
  expect(envois[0]).toMatchObject({ langue: 'en', type: 'erreur', mot: 'dataset' });
  expect(envois[0]!['lecon']).toMatch(/^superieur\/essai\//);
});

test("sans JavaScript et à l'impression", async ({ browser, page }) => {
  const sans = await browser.newContext({ javaScriptEnabled: false });
  const pageSansJs = await sans.newPage();
  await pageSansJs.goto(fiche);
  await expect(pageSansJs.locator('button.signaler').first()).toBeHidden();
  await sans.close();

  await page.goto(fiche);
  await expect(page.locator('button.signaler').first()).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('button.signaler:visible')).toHaveCount(0);
});

test('absent du diaporama', async ({ page }) => {
  await page.goto(`${fiche}diaporama/`);
  await expect(page.locator('.signaler')).toHaveCount(0);
  await expect(page.locator('#signalement')).toHaveCount(0);
});

for (const theme of ['clair', 'sombre']) {
  for (const largeur of [320, 1280]) {
    test(`lisible et accessible à ${largeur} px, thème ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 900 });
      await page.goto(fiche);
      if (theme === 'sombre') await page.locator('html').evaluate((el) => el.classList.add('dark'));
      await boutonDeCarte(page, 'carte-1-3').click();
      await formulaire(page).getByRole('radio', { name: 'Autre' }).check();
      await expect(formulaire(page)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      const cibles = [
        ...(await formulaire(page).locator('label:has(input[type=radio])').all()),
        ...(await formulaire(page).getByRole('button').all()),
        boutonDeCarte(page, 'carte-1-2'),
      ];
      for (const cible of cibles) {
        const boite = (await cible.boundingBox())!;
        expect(boite.height, await cible.innerText()).toBeGreaterThanOrEqual(47.5);
        expect(boite.width).toBeGreaterThanOrEqual(47.5);
      }
      const rapport = await new AxeBuilder({ page }).analyze();
      expect(rapport.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    });
  }
}

test('un refus de « Autre » ne bloque plus après un autre choix', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-2').click();
  await formulaire(page).getByRole('radio', { name: 'Autre' }).check();
  await formulaire(page).getByRole('textbox').fill('   ');
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(formulaire(page).getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  expect(envois).toHaveLength(0);
  await formulaire(page).getByRole('radio', { name: "Je n'ai pas compris" }).check();
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  expect(envois).toHaveLength(1);
  expect(envois[0]).toMatchObject({ type: 'pas-compris', texte: '' }); // les espaces seuls sont réduits à vide
});

test("pendant un envoi, le focus reste dans le formulaire : Échap ferme", async ({ page }) => {
  let ouvrir!: () => void;
  const porte = new Promise<void>((resolve) => (ouvrir = resolve));
  await simuler(page, async (route) => {
    await porte;
    await route.fulfill({ status: 204 }).catch(() => {});
  });
  await page.goto(fiche);
  const bouton = boutonDeCarte(page, 'carte-1-3');
  await bouton.click();
  await formulaire(page).getByRole('radio').first().press('Space');
  await page.keyboard.press('Enter');
  await expect(formulaire(page).getByRole('button', { name: 'Envoyer' })).toBeDisabled();
  const zone = page.locator('#signalement-zone');
  await expect(zone).toBeFocused();
  await expect(zone).toHaveRole('group');
  await expect(zone).toHaveAccessibleName("Qu'est-ce qui ne va pas ?");
  await expect(zone).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('Escape');
  await expect(formulaire(page)).toBeHidden();
  await expect(bouton).toBeFocused();
  await bouton.click();
  await expect(formulaire(page).getByRole('textbox')).toBeEditable(); // l'annulation rend la saisie
  ouvrir();
});

test("une touche Entrée maintenue n'annule pas l'envoi", async ({ page }) => {
  let ouvrir!: () => void;
  const porte = new Promise<void>((resolve) => (ouvrir = resolve));
  const envois = await simuler(page, async (route) => {
    await porte;
    await route.fulfill({ status: 503 });
  });
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-3').click();
  const champ = formulaire(page).getByRole('textbox');
  await champ.fill('Mon texte gardé');
  await formulaire(page).getByRole('radio', { name: 'Il y a une erreur' }).check();
  await page.keyboard.down('Enter');
  await expect(formulaire(page).getByRole('button', { name: 'Envoyer' })).toBeDisabled();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(formulaire(page)).toBeVisible();
  await expect(champ).toHaveValue('Mon texte gardé');
  await expect(champ).not.toBeEditable();
  expect(envois).toHaveLength(1);
  ouvrir();
  await expect(etat(page)).toHaveText(/L'envoi n'a pas marché/);
  await expect(champ).toHaveValue('Mon texte gardé');
  await expect(champ).toBeEditable();
  expect(envois).toHaveLength(1);
});

for (const [statut, issue] of [[204, 'succès'], [503, 'échec']] as const) {
  test(`une touche Entrée maintenue n'envoie qu'une fois : ${issue} immédiat`, async ({ page }) => {
    const envois = await simuler(page, (route) => route.fulfill({ status: statut }));
    await page.goto(fiche);
    await boutonDeCarte(page, 'carte-1-3').click();
    const champ = formulaire(page).getByRole('textbox');
    await champ.fill('Mon texte gardé');
    await formulaire(page).getByRole('radio', { name: 'Il y a une erreur' }).check();
    await page.keyboard.down('Enter');
    const message = statut === 204 ? "Merci, c'est envoyé." : /L'envoi n'a pas marché/;
    await expect(etat(page)).toHaveText(message);
    for (let i = 0; i < 10; i++) {
      await page.keyboard.down('Enter'); // répétition automatique de la touche
      await page.waitForTimeout(30);
    }
    await page.keyboard.up('Enter');
    expect(envois).toHaveLength(1);
    await expect(etat(page)).toHaveText(message);
    if (statut === 204) {
      await expect(formulaire(page)).toBeHidden();
    } else {
      await expect(champ).toHaveValue('Mon texte gardé');
      await page.keyboard.press('Enter'); // une nouvelle frappe réessaie
      await expect.poll(() => envois.length).toBe(2);
    }
  });
}

test('dans le texte, Entrée maintenue ajoute des lignes', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-3').click();
  const champ = formulaire(page).getByRole('textbox');
  await champ.fill('a');
  for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(champ).toHaveValue('a\n\n\n');
  expect(envois).toHaveLength(0);
});

test('les caractères de contrôle refusés par le service ne partent pas', async ({ page }) => {
  const envois = await simuler(page);
  await page.goto(fiche);
  await boutonDeCarte(page, 'carte-1-2').click();
  const champ = formulaire(page).getByRole('textbox');
  const saisir = (valeur: string) => champ.evaluate((el: HTMLTextAreaElement, v) => (el.value = v), valeur);
  await formulaire(page).getByRole('radio', { name: 'Autre' }).check();
  await saisir('\u000b\u0085'); // rien d'écrit pour le service : refus expliqué, comme pour des espaces
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(champ).toHaveAttribute('aria-invalid', 'true');
  expect(envois).toHaveLength(0);
  await formulaire(page).getByRole('radio', { name: 'Il y a une erreur' }).check();
  await saisir('Un\u000b été\u007f\u009f\r\nà\tla\u001f mer');
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  expect(envois).toHaveLength(1);
  expect(envois[0]).toMatchObject({ texte: 'Un été\nà\tla mer' });
});

test('le focus après un envoi : bouton de la carte au succès, « Envoyer » à l\'échec', async ({ page }) => {
  let statut = 503;
  await simuler(page, (route) => route.fulfill({ status: statut }));
  await page.goto(fiche);
  const bouton = boutonDeCarte(page, 'carte-1-3');
  await bouton.click();
  await formulaire(page).getByRole('radio', { name: 'Il y a une erreur' }).check();
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText(/L'envoi n'a pas marché/);
  await expect(formulaire(page).getByRole('button', { name: 'Envoyer' })).toBeFocused();
  statut = 204;
  await formulaire(page).getByRole('button', { name: 'Envoyer' }).click();
  await expect(etat(page)).toHaveText("Merci, c'est envoyé.");
  await expect(bouton).toBeFocused();
});
