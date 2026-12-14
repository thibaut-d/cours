// Après pnpm build, imprimer les deux CV avec les ressources locales et les liens publics.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

await mkdir('public/cv', { recursive: true });
const navigateur = await chromium.launch();
try {
  const page = await navigateur.newPage({ colorScheme: 'light', javaScriptEnabled: false });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const fichier = resolve('dist', '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
    if (url.origin !== 'https://seedwy.com' || !fichier.startsWith(resolve('dist') + sep)) return route.abort();
    return route.fulfill({ path: fichier });
  });
  await page.emulateMedia({ media: 'print' });
  for (const [langue, chemin] of [['FR', '/cv/'], ['EN', '/en/cv/']]) {
    await page.goto('https://seedwy.com' + chemin);
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
    if (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length !== 1) {
      throw new Error('Le CV ' + langue + ' doit tenir sur une page.');
    }
    await writeFile(`public/cv/Thibaut-Deveraux-CV-${langue}.pdf`, pdf);
  }
} finally {
  await navigateur.close();
}
