// @ts-check
import { defineConfig } from 'astro/config';

// Site entier de seedwy.com, servi à la racine ; les cours vivent sous `/cours/` (src/pages/cours/,
// public/cours/) et leurs liens passent par lien() (src/lib/lien.ts).
export default defineConfig({
  site: 'https://seedwy.com',
  output: 'static',
});
