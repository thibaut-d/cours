// Types des composants du portail, repris d'AstroWind (src/types.d.ts, licence MIT : voir LICENCE-astrowind.txt),
// réduits à ceux qui servent.
import type { HTMLAttributes } from 'astro/types';

export interface CallToAction extends Omit<HTMLAttributes<'a'>, 'slot'> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'link';
  text?: string;
  icon?: string;
  classes?: Record<string, string>;
  type?: 'button' | 'submit' | 'reset';
}

export interface Headline {
  title?: string;
  subtitle?: string;
  tagline?: string;
  classes?: Record<string, string>;
}

export interface Widget {
  id?: string;
  isDark?: boolean;
  bg?: string;
  classes?: Record<string, string | Record<string, string>>;
}

/** Lien d'un menu (en-tête, pied de page). */
export interface Lien {
  text: string;
  href: string;
  ariaLabel?: string;
  icon?: string;
}

/** Colonne de liens du pied de page. */
export interface ColonneLiens {
  title: string;
  links: Lien[];
}
