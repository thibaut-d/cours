// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';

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
    // Icônes du jeu Tabler, limitées à celles que le portail utilise.
    icon({
      include: {
        tabler: ['seedling', 'moon', 'sun', 'rss', 'brand-github', 'trending-up', 'arrow-right', 'arrow-left', 'download', 'chevron-left', 'chevron-right'],
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
