// Flux RSS du blog (/rss.xml), repris de src/pages/rss.xml.ts d'AstroWind (licence MIT : voir
// src/portail/LICENCE-astrowind.txt).
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../portail/config';
import { adresseBillet, libelleCategorie } from '../portail/blog/billets';
import { billetsPublies } from '../portail/blog/publies';

export async function GET(context: APIContext) {
  const billets = await billetsPublies();
  return rss({
    title: `Blog ${SITE.name}`,
    description: 'Articles de fond, courtes introductions, cours en PDF ou PowerPoint.',
    site: context.site ?? 'https://seedwy.com',
    items: billets.map((b) => ({
      link: adresseBillet(b),
      title: b.data.titre,
      description: b.data.extrait,
      pubDate: b.data.date,
      categories: [libelleCategorie(b.data.categorie), ...b.data.etiquettes],
    })),
    customData: `<language>${SITE.language}</language>`,
  });
}
