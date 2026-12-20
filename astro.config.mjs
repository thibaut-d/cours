// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';
import { resolve } from 'node:path';
import { bornerServeur } from './scripts/garde-serveur.mjs';
import { imagesCours } from './scripts/images-cours.ts';

// La racine du glob est résolue avant que Vite cherche les fichiers.
const contenu = resolve(process.env.CONTENU_DIR ?? 'contenu');
const exclus = [
  'prive', 'sources', 'docs', 'todo', 'deploy', 'cache-cours', 'redirection-pages',
  'dist', 'dist-blog', 'dist-essai', 'coverage', 'playwright-report', 'test-results',
  '.agents', '.codex-attachments', '.superpowers', '.githooks', '.github', '.pnpm-store', 'captures',
];
if (contenu === resolve('contenu')) exclus.push('e2e');

// Site entier de seedwy.com, servi à la racine ; les cours vivent sous `/cours/` (src/pages/cours/,
// public/cours/) et leurs liens passent par lien() (src/lib/lien.ts). Le portail (accueil, blog) est fait de
// composants AstroWind (src/portail/) ; Tailwind n'est importé que par sa mise en page.
export default defineConfig({
  site: 'https://seedwy.com',
  output: 'static',

  // Police du portail : Inter, téléchargée à la construction et servie par le site (jamais de CDN à la
  // lecture). Insérée par <Font /> dans src/portail/layouts/Portail.astro ; les cours gardent Luciole.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],

  integrations: [
    imagesCours(),
    {
      name: 'duree-serveur-agent',
      hooks: { 'astro:config:setup': ({ command }) => bornerServeur(command) },
    },
    // Icônes du jeu Tabler, limitées à celles que le portail utilise.
    icon({
      include: {
        tabler: ['seedling', 'moon', 'sun', 'rss', 'brand-github', 'trending-up', 'arrow-right', 'arrow-left', 'download', 'chevron-left', 'chevron-right'],
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { '@images-cours': contenu } },
    server: {
      strictPort: true,
      watch: { ignored: [...exclus, '.portail-*', '.essai-*'].map((nom) => resolve(nom).replaceAll('\\', '/') + '/**') },
    },
    preview: { strictPort: true },
  },
});
