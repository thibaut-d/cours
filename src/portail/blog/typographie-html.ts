// Typographie française dans le corps des billets : mêmes espaces insécables que les leçons
// (src/lib/typographie.ts), appliquées au HTML rendu du Markdown (SinglePost.astro). Seul le texte entre les
// balises est traité ; les attributs, le code (`code`, `pre`) et les scripts restent intacts.
import { typographier } from '../../lib/typographie';

const INTACTS = /^<(\/?)(code|pre|script|style)\b/i;

export function typographierHtml(html: string): string {
  let profondeur = 0;
  return html
    .split(/(<[^>]*>)/)
    .map((morceau) => {
      if (morceau.startsWith('<')) {
        const m = INTACTS.exec(morceau);
        if (m) profondeur = Math.max(0, profondeur + (m[1] ? -1 : 1));
        return morceau;
      }
      return profondeur > 0 ? morceau : typographier(morceau);
    })
    .join('');
}
