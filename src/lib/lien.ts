// Liens internes. Le site est servi à la racine de seedwy.com ; les cours vivent sous `/cours/`.
const sansBarreInitiale = (chemin: string) => chemin.replace(/^\/+/, '');

/** Lien vers une page ou un fichier des cours : `/cours/<chemin>`. */
export function lien(chemin: string): string {
  return `/cours/${sansBarreInitiale(chemin)}`;
}

/** Lien vers une page du site hors des cours (portail, blog) : `/<chemin>`. */
export function lienSite(chemin: string): string {
  return `/${sansBarreInitiale(chemin)}`;
}
