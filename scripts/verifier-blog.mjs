// Vérifie les sorties réelles du blog, y compris les images référencées dans le Markdown.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const sortie = 'dist-blog';
const lire = (...chemin) => readFileSync(join(sortie, ...chemin), 'utf8');
const rss = lire('rss.xml');
const accueil = lire('index.html');
const listes = readdirSync(join(sortie, 'blog'), { recursive: true })
  .filter((nom) => /^(?:\d+[\\/])?index\.html$/.test(nom))
  .map((nom) => lire('blog', nom)).join('\n');

const billets = readdirSync('contenu/blog').filter((nom) => nom.endsWith('.md'));
for (const fichier of billets) {
  const slug = fichier.slice(0, -3);
  const adresse = '/blog/' + slug + '/';
  const page = lire('blog', slug, 'index.html');
  if (!page.includes('<h1') || !rss.includes(adresse) || !listes.includes(adresse)) {
    throw new Error('Billet absent de la page, des listes ou du flux RSS : ' + slug);
  }
  const source = readFileSync(join('contenu/blog', fichier), 'utf8');
  const entete = parse(source.split(/^---\s*$/m)[1]);
  if (entete.image) {
    statSync(join('contenu/blog', entete.image));
    const partage = page.match(/<meta property="og:image" content="https:\/\/seedwy\.com(\/[^"]+\.jpe?g)"/);
    if (!partage || !statSync(join(sortie, decodeURIComponent(partage[1]))).isFile()) {
      throw new Error('Image de partage absente : ' + slug);
    }
  }
  for (const [, chemin] of page.matchAll(/<img\b[^>]*?\ssrc="(\/[^"]+)"/g)) {
    const local = decodeURIComponent(new URL(chemin, 'https://seedwy.com').pathname);
    if (!statSync(join(sortie, local)).isFile()) throw new Error('Image invalide : ' + local);
  }
}
if (billets.length && !accueil.includes('id="derniers-articles"')) throw new Error('Accueil sans derniers articles');
console.log(billets.length + ' billets vérifiés, listes, images, accueil et RSS.');
