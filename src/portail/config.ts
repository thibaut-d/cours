// Réglages du portail seedwy.com : remplace le module `astrowind:config` d'AstroWind (src/config.yaml et
// src/navigation.ts). Les adresses internes passent par lienSite() et lien() (src/lib/lien.ts).
import { lien, lienSite } from '../lib/lien';
import type { ColonneLiens, Lien } from './types';

export const SITE = {
  name: 'Seedwy',
  description: 'Projets, cours illustrés et articles.',
  language: 'fr',
  /** Thème par défaut : celui du système, modifiable par le bouton de l'en-tête. */
  theme: 'system',
} as const;

export const MENU_ENTETE: Lien[] = [
  { text: 'Projets', href: lienSite('#projets') },
  { text: 'Cours', href: lien('') },
  { text: 'Blog', href: lienSite('blog/') },
  { text: 'CV', href: lienSite('cv/') },
  { text: 'Contact', href: lienSite('contact/') },
];

export const DEPOT = 'https://github.com/thibaut-d/cours';

export const PIED_DE_PAGE: { links: ColonneLiens[]; socialLinks: Lien[]; footNote: string } = {
  links: [{ title: 'Le site', links: MENU_ENTETE }],
  socialLinks: [{ text: '', href: 'https://github.com/thibaut-d', ariaLabel: 'GitHub de l’auteur', icon: 'tabler:brand-github' }],
  footNote: `<a class="text-link underline hover:no-underline" href="${DEPOT}">Site statique, code ouvert</a>`,
};
