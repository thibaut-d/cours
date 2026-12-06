// GitHub Pages (thibaut-d.github.io/cours/) ne sert plus le site : il renvoie vers seedwy.com/cours/.
// `node scripts/redirection-pages.mjs` écrit redirection-pages/index.html et 404.html (même page) ;
// le workflow publie ce dossier à la place de dist.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://seedwy.com';
const ACCUEIL = `${SITE}/cours/`;

/** Adresse sur seedwy.com d'un chemin de l'ancien site (/cours/...). Tout le reste va à l'accueil des cours. */
export function cibleRedirection(chemin) {
  if (chemin.startsWith('/cours/') && chemin !== '/cours/') return `https://seedwy.com${chemin}`;
  return 'https://seedwy.com/cours/';
}

/** La page : le script (même règle que cibleRedirection) redirige tout de suite ; le meta refresh, retardé, sert de secours. */
export function pageRedirection() {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Les cours sont sur seedwy.com</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="canonical" href="${ACCUEIL}">
<script>
${cibleRedirection.toString()}
location.replace(cibleRedirection(location.pathname) + (location.pathname.startsWith('/cours/') ? location.search + location.hash : ''));
</script>
<meta http-equiv="refresh" content="2; url=${ACCUEIL}">
</head>
<body>
<p>Les cours ont déménagé : <a href="${ACCUEIL}">seedwy.com/cours/</a></p>
</body>
</html>
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync('redirection-pages', { recursive: true });
  for (const f of ['index.html', '404.html']) writeFileSync(`redirection-pages/${f}`, pageRedirection());
  console.log('redirection-pages/index.html et 404.html écrits');
}
