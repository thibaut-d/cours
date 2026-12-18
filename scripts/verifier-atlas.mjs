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
    const erreurs = [];
    page.on('pageerror', (erreur) => erreurs.push(erreur.message));
    await page.goto(
      origine + lien((langue === 'fr' ? '' : 'en/') + 'superieur/data-sciences/atlas-reseaux-neurones/'),
    );
    const atlas = page.locator('#atlas');
    await expect(atlas).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: 'html {scroll-behavior: auto !important}' });
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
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
        if (id === 'transformer') {
          await exp.locator('[type=checkbox]').check();
          await expect(resultat).toContainText('≈ 2 (');
          await exp.locator('[data-retour]').click();
        }
      }
    }
    const profils = page.locator('[data-profil]');
    expect(await profils.count()).toBeGreaterThanOrEqual(104);
    const echecs = await profils.evaluateAll((blocs) =>
      blocs.flatMap((bloc) => {
        const nom = bloc.closest('article').id;
        const [xs] = JSON.parse(bloc.dataset.profil);
        const code = bloc.nextElementSibling.querySelector('code');
        const curseur = bloc.querySelector('input');
        const quitter = () => bloc.querySelector('[data-retour]').click();
        if (bloc.hidden) return [nom];
        for (const i of [2, 3, 4, 0, 1]) {
          if (curseur.valueAsNumber !== i || !code.textContent.includes('tensor(' + xs[i] + ','))
            return [nom];
          bloc.querySelector('[data-pas="1"]').click();
        }
        bloc.querySelector('[data-pas="-1"]').click();
        if (curseur.valueAsNumber !== 1) return [nom];
        quitter();
        return curseur.valueAsNumber === 2 ? [] : [nom];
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
