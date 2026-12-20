// Vérifier les vrais contenus après une construction avec APERCU=1.
// node scripts/verifier-atlas.mjs http://127.0.0.1:4321
import { chromium, expect } from '@playwright/test';
import { lien } from '../src/lib/lien.ts';
import { mkdir } from 'node:fs/promises';

const origine = process.argv[2] ?? 'http://127.0.0.1:4321';
const navigateur = await chromium.launch();
const dossier = 'test-results/atlas';
await mkdir(dossier, { recursive: true });
try {
  for (const langue of ['fr', 'en']) {
    const page = await navigateur.newPage({ reducedMotion: 'reduce' });
    page.setDefaultNavigationTimeout(120_000);
    const erreurs = [];
    page.on('pageerror', (erreur) => erreurs.push(erreur.message));
    await page.goto(
      origine + lien((langue === 'fr' ? '' : 'en/') + 'superieur/data-sciences/atlas-reseaux-neurones/'),
      { waitUntil: 'domcontentloaded' },
    );
    const atlas = page.locator('#atlas');
    await expect(atlas).toBeVisible();
    await expect(page.locator('[data-bloc]')).toHaveCount(27);
    const selectif = page.locator('[data-experience=selectivite]');
    await atlas.locator('nav [data-ouvrir="6"]').click();
    await atlas.locator('a[href="#memoire-selective"]').click();
    await expect(selectif).toBeVisible();
    await selectif.locator('[data-pas="1"]').click();
    await selectif.locator('[data-pas="1"]').click();
    await expect(selectif.getByRole('status')).toContainText(/0[,.]572/);
    await selectif.locator('[data-retour]').click();
    await page.locator('#memoire-selective > summary').click();
    await atlas.locator('nav [data-ouvrir="0"]').click();
    const situations = page.locator('.chapitre .situation');
    await expect(situations).toHaveCount(40);
    await expect(page.locator('.chapitre:has(.situation)')).toHaveCount(30);
    await expect(page.locator('#chapitre-20 ~ .carte .situation')).toHaveCount(6);
    expect(await situations.evaluateAll(elements => elements.every(s => {
      const carte = s.closest('.carte');
      const figure = carte.querySelector(':scope > .illustration');
      const image = s.querySelector('img');
      return image?.alt && figure && (s.compareDocumentPosition(figure) & Node.DOCUMENT_POSITION_FOLLOWING)
        && carte.dataset.texte.includes(s.querySelector('h3').textContent);
    }))).toBe(true);
    const observations = page.locator('[data-vues]');
    await expect(observations).toHaveCount(17);
    await expect(page.locator('.situation [data-indice]')).toHaveCount(6);
    for (const id of ['chaine', 'dino', 'dual']) {
      await expect(page.locator('#exemple-fiche-' + id + ' [data-vues] button')).toHaveCount(3);
    }
    for (const observation of await observations.all()) {
      const boutons = observation.getByRole('button');
      const etat = observation.getByRole('status');
      for (let i = (await boutons.count()) - 1; i >= 0; i--) {
        const bouton = boutons.nth(i);
        await bouton.press('Enter');
        await expect(bouton).toHaveAttribute('aria-pressed', 'true');
        await expect(etat).toHaveText(await bouton.getAttribute('data-description'));
      }
    }
    const mesures = atlas.locator('[data-mesures]');
    const image = mesures.locator('img');
    await expect(image).toBeVisible();
    await image.evaluate(img => img.decode());
    await expect(mesures.locator('svg')).toBeHidden();
    const lectures = mesures.locator('[data-valeur-a], [data-valeur-b]');
    const quart = langue === 'fr' ? '0,25' : '0.25';
    await expect(lectures).toHaveText(['1', quart]);
    const inversion = mesures.locator('[data-inverser]');
    const ecart = langue === 'fr' ? '0,75' : '0.75';
    await expect(mesures.locator('[data-difference]')).toHaveText(ecart);
    await inversion.press('Enter');
    await expect(lectures).toHaveText([quart, '1']);
    await mesures.locator('summary').press('Enter');
    await expect(mesures.locator('svg')).toBeVisible();
    await expect(mesures.locator('[data-capteur]')).toHaveText(['A', 'B']);
    await expect(mesures.locator('[data-difference]')).toHaveText('−' + ecart);
    await expect(mesures.locator('svg')).toContainText(ecart + ' mm');
    await inversion.press('Space');
    await expect(lectures).toHaveText(['1', quart]);
    await mesures.locator('summary').press('Enter');
    await expect(mesures.locator('[data-capteur]')).toHaveText(['B', 'A']);
    await expect(mesures.locator('[data-difference]')).toHaveText(ecart);
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: 'html {scroll-behavior: auto !important}' });
    const table = page.locator('#palet');
    await expect(table).toBeVisible();
    const pas = table.locator('[data-pousser]');
    const etat = table.getByRole('status');
    const horizon = table.locator('[data-horizon]');
    await expect(horizon).toHaveValue('2');
    await expect(etat).toContainText('12 cm');
    await horizon.press('ArrowRight');
    await expect(etat).toContainText('10 + 20 = 30 cm');
    await expect(table.locator('[value="4"][name=voie]')).toBeChecked();
    await horizon.press('ArrowLeft');
    await expect(table.locator('[value="0"][name=voie]')).toBeChecked();
    await pas.press('Enter');
    await pas.press('Enter');
    await table.locator('[data-revoir]').press('Enter');
    await expect(etat).toContainText(langue === 'fr' ? 'bloqués' : 'blocked');
    await expect(etat).toContainText(langue === 'fr' ? 'plus de 3 cm' : 'more than 3 cm');
    await table.locator('[data-zero]').click();
    await expect(horizon).toHaveValue('2');
    await horizon.press('End');
    await table.locator('[data-derive]').press('End');
    await pas.press('Enter');
    await pas.press('Enter');
    await expect(etat).toContainText('= 1 cm');
    await table.locator('[data-avant]').click();
    await expect(etat).toContainText(langue === 'fr' ? '= 0,5 cm' : '= 0.5 cm');
    await pas.click();
    await table.locator('[data-revoir]').click();
    await expect(etat).toContainText('0 / 6');
    await expect(etat).toContainText(langue === 'fr' ? 'pas bougé' : 'not moved');
    await expect(etat).not.toContainText('= 0 cm');
    await pas.click();
    await expect(etat).toContainText(langue === 'fr' ? '= 4,5 cm' : '= 4.5 cm');
    await table.locator('[data-avant]').click();
    const lecturePalet = table.locator('[data-jouer]');
    await lecturePalet.click();
    await expect(etat).toContainText('1 / 6');
    await lecturePalet.click();
    await expect(lecturePalet).not.toHaveText('Pause');
    await table.locator('[data-zero]').click();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await table.scrollIntoViewIfNeeded();
      expect(await table.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
      if (width === 390 || width === 1280) {
        await page.locator('#exemple-fiche-monde img').evaluate(i => i.decode());
        await page.locator('#exemple-fiche-monde').screenshot({path: `${dossier}/${langue}-${width}-scene.png`});
        await table.screenshot({path: `${dossier}/${langue}-${width}-palet.png`});
      }
      const photo = async (nom) => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (width === 390 || width === 1280)
          await page.screenshot({ path: `${dossier}/${langue}-${width}-${nom}.png` });
      };
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await photo('accueil');
      for (const i of [1, 2, 3, 4, 5, 6, 0]) {
        await atlas.locator(`nav [data-ouvrir="${i}"]`).click();
        await expect(atlas.locator('[data-mode]').nth(i)).toBeVisible();
        if (i === 1) {
          await atlas.locator('#centre').selectOption({ label: 'CNN' });
          await atlas.locator('[data-apres] button').filter({ hasText: 'ResNet' }).click();
          await expect(atlas.locator('[data-notice] h3')).toHaveText('ResNet');
          await atlas.locator('#centre').selectOption({ label: 'Transformer' });
        }
        if (i === 3) {
          await atlas.locator('.duo select').first().selectOption({ label: 'MLP' });
          await expect(atlas.locator('.duo h3').first()).toHaveText('MLP');
        }
        if (i === 4) {
          await atlas.locator('[data-question]').nth(2).click();
          await atlas.locator('[data-reponse=oui]').click();
          await expect(atlas.locator('[data-precision]')).toBeVisible();
          await atlas.locator('[data-suite=non]').click();
          await expect(atlas.locator('[data-conseil] h3')).toHaveText('Mamba');
        }
        if (i === 6) {
          const autres = atlas.locator('.autre-demo');
          await expect(autres).toHaveCount(7);
          for (const demo of await autres.all()) {
            await demo.locator('summary').click();
            const avant = await demo.locator('svg').innerHTML();
            await demo.locator('[data-pas="1"]').click();
            expect(await demo.locator('svg').innerHTML()).not.toBe(avant);
            await demo.locator('[data-retour]').click();
            await demo.locator('summary').click();
          }
        }
        await photo('mode-' + i);
      }
      for (const id of ['rbf', 'mamba3', 'latency', 'recherche']) {
        await page
          .locator('#fiche-' + id + ' [data-profil]')
          .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await photo(id);
      }
      for (const id of ['mlp', 'cnn', 'transformer']) {
        const exp = page.locator(`[data-experience=${id}]`);
        await exp.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await photo(id);
        const resultat = exp.locator('.resultat');
        const avant = await resultat.innerText();
        await exp.locator('[data-pas="1"]').click();
        await expect(resultat).not.toHaveText(avant);
        await exp.locator('[data-retour]').click();
        await expect(resultat).toHaveText(avant);
        if (id === 'mlp') {
          const regler = async (rang, valeur) =>
            exp.locator('input').nth(rang).evaluate((c, v) => {
              c.value = v;
              c.dispatchEvent(new Event('input', { bubbles: true }));
            }, String(valeur));
          const refaire = langue === 'fr' ? 'Refaire la mesure' : 'Measure again';
          await expect(resultat).toContainText(refaire);
          await regler(0, 0.5);
          await expect(resultat).toContainText(
            langue === 'fr' ? 'Aucune nouvelle mesure demandée' : 'No repeat requested',
          );
          await regler(1, 0.25);
          await regler(2, 1);
          await expect(resultat).toContainText(refaire);
          await exp.locator('[data-retour]').click();
          await expect(resultat).toHaveText(avant);
        }
        if (id === 'transformer') {
          await exp.locator('[type=checkbox]').check();
          await expect(resultat).toContainText('≈ 2 (');
          await exp.locator('[data-retour]').click();
        }
      }
    }
    const profils = page.locator('[data-profil]');
    const yolo = page.locator('[data-profil=yolo]');
    const dessin = yolo.locator('svg');
    await dessin.scrollIntoViewIfNeeded();
    const boite = await dessin.boundingBox();
    await dessin.click({ position: { x: boite.width * 0.4, y: boite.height * 0.3 } });
    await expect(yolo.locator('.resultat')).toContainText('= 1');
    await yolo.locator('[data-retour]').click();
    const rbf = page.locator('[data-profil=rbf]');
    const premier = rbf.locator('input').first();
    await premier.press('ArrowRight');
    await expect(premier).toHaveValue('0.01');
    await rbf.locator('[data-lire]').click();
    await expect(premier).not.toHaveValue('0.01');
    await rbf.locator('[data-lire]').click();
    await expect(rbf.locator('[data-lire]')).not.toHaveText('Pause');
    await rbf.locator('[data-retour]').click();
    expect(await profils.count()).toBe(144);
    const echecs = await profils.evaluateAll((blocs) =>
      blocs.flatMap((bloc) => {
        const nom = bloc.closest('article').id;
        const code = bloc.nextElementSibling.querySelector('code');
        const champs = bloc.querySelectorAll('input[type=range]');
        const svg = bloc.querySelector('svg');
        const etat = () =>
          [
            ...Array.from(champs, (c) => c.value),
            code.textContent,
            svg.innerHTML,
            bloc.querySelector('.resultat').textContent,
          ].join('|');
        const initial = etat(),
          dessin = svg.innerHTML;
        if (
          bloc.hidden ||
          champs.length !== 2 ||
          !dessin ||
          !bloc.querySelector('.calcul-direct').textContent
        )
          return [nom];
        const [x, k] = champs;
        const depart = x.value;
        bloc.querySelector('[data-pas="1"]').click();
        if (x.value === depart) return [nom + ' pas'];
        bloc.querySelector('[data-pas="-1"]').click();
        if (etat() !== initial) return [nom + ' arrière'];
        let change = false;
        for (const a of [x.min, x.max])
          for (const b of [k.min, k.max]) {
            x.value = a;
            k.value = b;
            k.dispatchEvent(new Event('input', { bubbles: true }));
            const valeurs = Array.from(bloc.querySelectorAll('[data-valeur]'), (e) =>
              e.textContent.replace(',', '.').replace('−', '-'),
            );
            if (
              !code.textContent.includes('tensor(' + valeurs[0] + ',') ||
              !code.textContent.includes('param = ' + valeurs[1] + '\n')
            )
              return [nom + ' code'];
            if (/NaN|Infinity|undefined/.test(etat())) return [nom + ' calcul'];
            change ||= svg.innerHTML !== dessin;
          }
        bloc.querySelector('[data-retour]').click();
        return change && etat() === initial ? [] : [nom + ' dessin ou retour'];
      }),
    );
    expect(echecs).toEqual([]);
    const absents = await page
      .locator('main a[href^="#"]')
      .evaluateAll((liens) =>
        liens.map((a) => a.hash).filter((h) => h && !document.getElementById(h.slice(1))),
      );
    expect(absents).toEqual([]);
    await expect(atlas.locator('[data-lu]')).toHaveCount(await page.locator('section.chapitre').count());
    await page.locator('#fiche-lstm [data-demo]').click();
    await expect(page.locator('[data-experience=lstm]')).toBeVisible();
    await atlas.locator('nav [data-ouvrir="0"]').click();
    const lecture = page.locator('[data-experience=mlp] [data-lire]');
    const parametre = page.locator('[data-experience=mlp] input').first();
    await lecture.click();
    await expect(parametre).not.toHaveValue('1');
    await lecture.click();
    await expect(lecture).not.toHaveText('Pause');
    for (const quiz of await page.locator('details.exercices').all()) {
      await quiz.locator('summary').click();
      for (const item of await quiz.locator('.exo').all()) {
        const reponse = await item.getAttribute('data-reponse');
        await item.getByRole('button', { name: reponse, exact: true }).click();
        await expect(item).toHaveClass(/exo-fini/);
      }
    }
    await atlas.locator('[data-lu]').first().check();
    await page.reload();
    await expect(atlas.locator('[data-lu]').first()).toBeChecked();
    expect(erreurs).toEqual([]);
    await page.close();
    console.log(langue, '✓');
  }
} finally {
  await navigateur.close();
}
