// Logique pure des pages par langue : quelle version afficher, à quelle adresse, avec quelle mention.
// La langue d'une version vient toujours de son contenu (`data.langue`), jamais de son identifiant.
import { adresse, type GroupeLecon, type Langue, type Version } from './versions';

export type Affichage = {
  version: Version;
  /** Chemin relatif à la base, dans la langue de la version affichée. */
  chemin: string;
  /** Clé de libellé quand la version n'est pas dans la langue du site. */
  mention?: 'enFrancais' | 'enAnglais';
};

/** La version montrée sur l'accueil d'une langue : celle de cette langue, sinon la principale avec une mention. */
export function affichageTuile(groupe: GroupeLecon, langueSite: Langue): Affichage {
  const version = groupe.versions[langueSite] ?? groupe.principale;
  const langue = version.data.langue;
  const chemin = adresse(version.data, groupe.slug, langue);
  if (langue === langueSite) return { version, chemin };
  return { version, chemin, mention: langue === 'fr' ? 'enFrancais' : 'enAnglais' };
}

/** Les versions affichées sur l'accueil d'une langue, une par groupe. */
export function versionsAffichees(groupes: GroupeLecon[], langueSite: Langue): Version[] {
  return groupes.map((g) => affichageTuile(g, langueSite).version);
}

export type PageLecon =
  | { groupe: GroupeLecon; chemin: string; version: Version }
  | { groupe: GroupeLecon; chemin: string; redirection: string };

/**
 * Pages d'une langue : une fiche par groupe qui a une version dans cette langue. En français s'y ajoute,
 * pour une leçon anglaise seule, une redirection de l'adresse française vers la page anglaise (liens
 * déjà partagés).
 */
export function pagesDeLangue(groupes: GroupeLecon[], langue: Langue): PageLecon[] {
  const pages: PageLecon[] = [];
  for (const groupe of groupes) {
    const version = groupe.versions[langue];
    const chemin = adresse(groupe.principale.data, groupe.slug, langue);
    if (version) pages.push({ groupe, chemin, version });
    else if (langue === 'fr' && groupe.principale.data.langue === 'en') {
      pages.push({ groupe, chemin, redirection: adresse(groupe.principale.data, groupe.slug, 'en') });
    }
  }
  return pages;
}

/** Adresse (relative à la base) de chaque version existante d'une leçon. */
export function adressesVersions(groupe: GroupeLecon): Partial<Record<Langue, string>> {
  const adresses: Partial<Record<Langue, string>> = {};
  for (const langue of ['fr', 'en'] as const) {
    const v = groupe.versions[langue];
    if (v) adresses[langue] = adresse(v.data, groupe.slug, langue);
  }
  return adresses;
}
