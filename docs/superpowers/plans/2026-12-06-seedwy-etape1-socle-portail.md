# Seedwy, étape 1 : socle et portail — plan d'exécution

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** le dépôt construit tout seedwy.com à la racine (accueil à quatre boîtes, blog), les cours restant
intacts et à leurs adresses `/cours/…`.

**Architecture:** base Astro `/` ; les pages de cours passent sous `src/pages/cours/` et leurs fichiers publics
sous `public/cours/`, `lien()` préfixe désormais `/cours` en dur. Le portail vit dans `src/portail/` :
composants AstroWind recopiés et adaptés (sans module virtuel `astrowind:config`), Tailwind 4 importé
**seulement** par la mise en page du portail. Blog = collection de contenu Markdown.

**Tech Stack:** Astro 7, Tailwind 4 (`@tailwindcss/vite`, `@tailwindcss/typography`), `astro-icon` +
`@iconify-json/tabler`, `tailwind-merge`, `@astrojs/rss`, API Fonts d'Astro (Inter, fontsource, auto-hébergée),
vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-seedwy-astrowind-design.md`

## Global Constraints

- Les adresses publiées des cours ne changent pas : `/cours/`, `/cours/en/`, `/cours/<public>/<matiere>/<lecon>/`,
  `…/diaporama/`, `…/diaporama/presentateur/`, `…/diaporama/diapositives.json`, et tout fichier public
  aujourd'hui servi sous `/cours/` (polices, pictos, icônes, manifeste).
- Pendant cette étape, les pages de cours gardent exactement leur apparence : aucune feuille Tailwind ne doit
  y être chargée.
- On récupère des composants AstroWind, jamais une page de démo, un texte de démo ou un widget inutile.
  Source : `onwidget/astrowind` (MIT), copie locale de référence dans le scratchpad de la session, ou nouveau
  clone en lecture seule. Mention de licence : `src/portail/LICENCE-astrowind.txt` (texte MIT d'origine).
- Règles AGENTS.md / CLAUDE.md : commits sans ligne de co-auteur, identité
  `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, `git add` explicite, jamais `--no-verify`, jamais le
  port 4321 (e2e via une configuration Playwright temporaire sur 4329), images générées seulement par Codex.
- Vie privée : identité professionnelle de l'auteur permise, rien sur sa famille ; contrôle
  `git log -p origin/main..HEAD | node scripts/verifier-prive.mjs --stdin` avant tout push.
- **Aucun push avant la tâche 6** : le dépôt est publié d'un bloc, une fois toutes les tâches vertes.
- Contrôles d'une tâche : `pnpm check && pnpm test && pnpm valider && pnpm build`, puis e2e et
  `pnpm verifier-diaporamas` (0 erreur, 0 avertissement).
- Lien Drive du cours NLP, exactement :
  `https://docs.google.com/presentation/d/1Bgj5igg7vZtmeYpnxDlGe4YxSZARnCM1/edit?usp=drive_link&rtpof=true&sd=true`
- Toute commande sur le VPS est faite ou approuvée par l'auteur ; le Caddy « edge » sert aussi
  algiagraph.com et brindilo.com : ne modifier que `seedwy.caddy`.

## Review Focus

- Une leçon anglaise seule (redirection depuis l'adresse française) : la page de redirection doit toujours
  viser `/cours/en/…` → test e2e existant `langue.spec.ts`, inchangé, doit passer.
- Les images de leçon (`/_astro/…` désormais à la racine) dans le diaporama, le PDF et le PowerPoint →
  `pnpm verifier-diaporamas` et `telechargements.spec.ts` doivent passer.
- Thème sombre du portail sur un téléphone (390 px) : boîtes lisibles, menu replié utilisable → e2e tâche 3.
- Un billet sans téléchargement ni image : la page et la liste ne cassent pas → fixture e2e tâche 4.
- Une ancienne adresse `thibaut-d.github.io/cours/6e/…` : la redirection mène à
  `https://seedwy.com/cours/6e/…` → test unitaire tâche 5.

---

### Task 1: Le site à la racine, les cours sous `/cours/`

**Files:**
- Modify: `astro.config.mjs` (`site: 'https://seedwy.com'`, plus de `base`)
- Modify: `src/lib/lien.ts`, `src/lib/lien.test.ts`
- Move: `src/pages/index.astro`, `src/pages/[public]/`, `src/pages/en/` → `src/pages/cours/…` (git mv)
- Move: `public/*` → `public/cours/*` (git mv : fonts, pictos, favicon.*, apple-touch-icon.png, icone-*.png,
  manifest.webmanifest)
- Modify: `src/layouts/Base.astro` (URL des polices via `lien('fonts/…')`)
- Modify: `scripts/verifier-diaporamas.ts` (`BASE = '/'`), `playwright.config.ts` (url d'attente
  `…/cours/` inchangée, vérifier), tout autre usage de `import.meta.env.BASE_URL`
- Create: `src/pages/index.astro` provisoire (une ligne : lien vers `/cours/`), remplacé tâche 3

**Interfaces:**
- Produces: `lien(chemin: string): string` → `/cours/<chemin sans barre initiale>` quelle que soit la base ;
  `lienSite(chemin: string): string` → `/<chemin sans barre initiale>` (liens du portail), dans
  `src/lib/lien.ts`.

- [ ] **Step 1: Tests unitaires de `lien` et `lienSite`**

```ts
it('préfixe /cours', () => expect(lien('/6e/')).toBe('/cours/6e/'));
it('racine des cours', () => expect(lien('')).toBe('/cours/'));
it('lien du portail', () => expect(lienSite('/blog/')).toBe('/blog/'));
it('racine du site', () => expect(lienSite('')).toBe('/'));
```

- [ ] **Step 2:** `pnpm test src/lib/lien.test.ts` → FAIL (`lienSite` absent).
- [ ] **Step 3:** implémenter les deux fonctions (préfixe constant, sans `BASE_URL`), changer la config,
  déplacer pages et fichiers publics, corriger `Base.astro` et `verifier-diaporamas.ts`.
- [ ] **Step 4:** `pnpm check && pnpm test && pnpm valider && pnpm build` → vert ; `dist/cours/index.html`,
  `dist/cours/en/index.html`, `dist/cours/fonts/luciole-400.woff2`, `dist/cours/manifest.webmanifest` existent.
- [ ] **Step 5:** e2e complets (config temporaire port 4329) → les 134 tests passent **sans modification de
  leurs adresses** ; `pnpm verifier-diaporamas` → 0 erreur, 0 avertissement.
- [ ] **Step 6:** Commit `Site à la racine de seedwy.com : les cours passent sous /cours/ sans changer d'adresse`.

### Task 2: Socle du portail (Tailwind, composants AstroWind, mise en page)

**Files:**
- Modify: `package.json` (dépendances : `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography`,
  `astro-icon`, `@iconify-json/tabler`, `tailwind-merge`, `@astrojs/rss` ; versions de l'AstroWind de
  référence), `astro.config.mjs` (plugin vite Tailwind, intégration `astro-icon` limitée aux icônes Tabler
  utilisées, `fonts` Inter via fontsource avec `cssVariable: '--font-inter'`)
- Create: `src/portail/config.ts` (nom du site, description, menus, liens du pied de page — remplace
  `astrowind:config`), `src/portail/styles/tailwind.css` (repris d'AstroWind, sans shadcn ni variantes
  inutiles), `src/portail/components/StylesSeedwy.astro` (jetons `--aw-*` : accent seedwy, clair et sombre,
  contraste AA), `src/portail/components/{Logo,ToggleTheme,ToggleMenu,ApplyColorMode}.astro`,
  `src/portail/components/ui/{Button,Headline,WidgetWrapper}.astro`,
  `src/portail/components/widgets/{Header,Footer}.astro`, `src/portail/types.ts` (types utiles seulement),
  `src/portail/utils.ts`, `src/portail/layouts/Portail.astro`, `src/portail/LICENCE-astrowind.txt`
- Test: `e2e/portail.spec.ts`, `e2e/socle.spec.ts` (ajout)

**Interfaces:**
- Consumes: `lienSite`, `lien` (tâche 1).
- Produces: `Portail.astro` props `{ titre: string; description?: string }` (lang `fr`, en-tête + pied de page,
  slot principal) ; `Button.astro`, `Headline.astro`, `WidgetWrapper.astro` aux props d'AstroWind ;
  `SITE` exporté par `src/portail/config.ts`.

Menu de l'en-tête : Projets (`/#projets`), Cours (`/cours/`), Blog (`/blog/`). Pied de page : liens GitHub de
l'auteur, mention « Site statique, code ouvert » vers `https://github.com/thibaut-d/cours`.

- [ ] **Step 1: Tests e2e**

```ts
test('aucune feuille Tailwind sur les cours', async ({ page }) => {
  await page.goto('/cours/');
  const css = await page.evaluate(() => [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules].map((r) => r.cssText); } catch { return []; } }).join('\n'));
  expect(css).not.toContain('--tw-');
});
test('page du portail : en-tête, menu et thème sombre', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header a[href="/cours/"]')).toBeVisible(); // au besoin après ouverture du menu mobile
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
});
```

- [ ] **Step 2:** lancer ces deux tests → le second FAIL.
- [ ] **Step 3:** installer, recopier et adapter les composants ; la page provisoire `/` utilise `Portail.astro`.
- [ ] **Step 4:** contrôles complets + e2e → verts ; captures Playwright de `/cours/`, d'une leçon 6e et d'une
  leçon NLP comparées aux captures prises avant la tâche 1 (identiques à l'œil).
- [ ] **Step 5:** Commit `Portail : socle Tailwind et composants AstroWind (en-tête, pied de page, boutons)`.

### Task 3: Accueil à quatre boîtes

**Files:**
- Create: `src/portail/components/widgets/Boites.astro` (adapté de `Projects` : image 16/10, étiquettes,
  titre, description, ligne « résultat » facultative avec `tabler:trending-up`, **un ou plusieurs liens**),
  `src/portail/accueil.ts` (données des boîtes), `src/portail/images/` (images, voir tâche 5 ; images
  provisoires sans texte acceptées en attendant)
- Modify: `src/pages/index.astro` (titre court, une phrase, `Boites` avec `id="projets"`, emplacement
  « Derniers articles » rempli tâche 4)
- Test: `e2e/portail.spec.ts`, `src/portail/accueil.test.ts`

**Interfaces:**
- Consumes: `groupesVisibles()` (`src/lib/lecons.ts`) pour compter les leçons publiées.
- Produces: `type Boite = { titre: string; description: string; etiquettes: string[]; image: ImageMetadata;
  liens: { libelle: string; href: string }[]; resultat?: string }` ;
  `boitesAccueil(nbLecons: number, dernierBillet?: Date): Boite[]` dans `src/portail/accueil.ts`.

Textes (spec) : Algiagraph, Brindilo, Cours, Blog ; liens `https://algiagraph.com`,
`https://github.com/thibaut-d/hyphagraph`, `https://brindilo.com`, `/cours/`, `/blog/`. Résultat Cours :
`${n} leçons, en français et en anglais` ; résultat Blog : date du dernier billet en français ; pas de résultat
pour Algiagraph et Brindilo.

- [ ] **Step 1: Tests**

```ts
it('quatre boîtes, Algiagraph a deux liens', () => {
  const b = boitesAccueil(32, new Date('2026-12-06'));
  expect(b.map((x) => x.titre)).toEqual(['Algiagraph', 'Brindilo', 'Cours', 'Blog']);
  expect(b[0]!.liens.map((l) => l.href)).toEqual(['https://algiagraph.com', 'https://github.com/thibaut-d/hyphagraph']);
  expect(b[0]!.resultat).toBeUndefined();
  expect(b[2]!.resultat).toBe('32 leçons, en français et en anglais');
});
```

e2e : à 390 px et à 1280 px, quatre `article` (ou `li`) de boîtes visibles, chaque lien a un `href` attendu,
pas de défilement horizontal, Axe sans violation en clair et en sombre (`page.emulateMedia({ colorScheme: 'dark' })`).

- [ ] **Step 2:** tests → FAIL. **Step 3:** implémenter. **Step 4:** contrôles + e2e verts.
- [ ] **Step 5:** Commit `Portail : accueil à quatre boîtes`.

### Task 4: Blog

**Files:**
- Modify: `src/content.config.ts` (collection `billets`, `glob({ pattern: '*.md', base: <CONTENU_DIR ou ./contenu>/blog })`)
- Create: `src/portail/blog/schema.ts`, `src/portail/blog/billets.ts` (tri, catégories, étiquettes, billets
  liés, pagination ; repris de `utils/blog.ts` d'AstroWind et simplifié), `src/portail/blog/billets.test.ts`,
  composants `src/portail/components/blog/{Grid,GridItem,List,ListItem,SinglePost,Tags,Pagination,RelatedPosts,Telechargements}.astro`,
  `src/portail/components/widgets/DerniersBillets.astro`
- Create: pages `src/pages/blog/[...page].astro` (liste paginée `/blog/`, `/blog/2/`…),
  `src/pages/blog/categorie/[categorie]/[...page].astro`, `src/pages/blog/etiquette/[etiquette]/[...page].astro`,
  `src/pages/blog/[billet].astro`, `src/pages/rss.xml.ts`
- Create: `contenu/blog/cours-nlp.md` (premier billet), `e2e/contenu-test/blog/{essai-complet,essai-minimal}.md`
- Modify: `src/pages/index.astro` (bloc « Derniers articles », 3 au plus)
- Test: `e2e/blog.spec.ts`

**Interfaces:**
- Produces: schéma `billet` : `{ titre: string; date: Date; extrait: string; categorie: 'article' | 'introduction' | 'cours-et-manifestes';
  etiquettes: string[]; image?: image(); auteur: string; telechargements: { libelle: string; format: 'pptx' | 'pdf'; href: string (https) }[] (défaut []); brouillon: boolean (défaut false) }`.
  Libellés des catégories : « Article », « Introduction », « Cours et manifestes ». Brouillons : publiés seulement
  si `APERCU`, comme les leçons.
- Produces: `billetsPublies(): Promise<Billet[]>` (date décroissante), `billetsLies(b, tous, n = 3)`.

Premier billet : catégorie `cours-et-manifestes`, étiquettes NLP, LLM, RAG, Agents ; présente le cours ;
téléchargement `{ libelle: 'Diaporama du cours', format: 'pptx', href: <lien Drive des contraintes> }` ;
lien vers la version web `/cours/superieur/data-sciences/…` (première leçon NLP par `ordre`). Auteur : nom
professionnel de l'auteur.

- [ ] **Step 1: Tests unitaires** (tri par date, filtre brouillon hors APERCU, catégorie → libellé, billets
  liés par étiquettes communes, refus d'un `href` non https).
- [ ] **Step 2: Tests e2e** : `/blog/` liste les deux billets de test ; page du billet complet montre le bouton
  « Télécharger (PPTX) » avec le bon `href` ; billet minimal sans image ni téléchargement s'affiche ;
  `/blog/categorie/introduction/` et `/rss.xml` répondent ; l'accueil montre « Derniers articles ».
- [ ] **Step 3:** FAIL → implémenter → contrôles + e2e verts.
- [ ] **Step 4:** Commit `Portail : blog (liste, catégories, étiquettes, RSS) et premier billet, le cours de NLP`.

### Task 5: Images des boîtes et redirection GitHub Pages

**Files:**
- Create: `src/portail/images/{algiagraph,brindilo,cours,blog}.webp` (16/10, 1280×800)
- Create: `scripts/redirection-pages.mjs` + `scripts/redirection-pages.test.mjs` (écrit
  `redirection-pages/index.html` et `404.html`)
- Modify: `.github/workflows/publier.yml` (l'artefact Pages devient `redirection-pages/`)

**Interfaces:**
- Produces: `cibleRedirection(chemin: string): string` : `/cours/6e/histoire/x/` →
  `https://seedwy.com/cours/6e/histoire/x/` ; `/cours` ou `/cours/` → `https://seedwy.com/cours/` ; tout autre
  chemin → `https://seedwy.com/cours/`. Le script de la page applique cette règle à `location.pathname`
  (+ `search` + `hash`), avec `<meta http-equiv="refresh">` vers `https://seedwy.com/cours/` en secours et un
  lien visible.

- [ ] **Step 1:** captures Playwright (1280×800) de https://algiagraph.com et https://brindilo.com/fr/ →
  webp ; **regarder chaque image** (Read). Site injoignable → illustration Codex.
- [ ] **Step 2:** Codex : deux illustrations 16/10 sans texte (Cours : livre ouvert et schémas ; Blog :
  diaporama et feuilles) via `codex exec -s workspace-write -C C:\code\cours "<consigne>" < /dev/null` ;
  regarder chaque image, relancer si texte ou sujet faux.
- [ ] **Step 3:** test unitaire de `cibleRedirection` (les trois cas ci-dessus) → FAIL → implémenter → PASS.
- [ ] **Step 4:** contrôles complets verts. Commit `Portail : images des boîtes ; GitHub Pages renvoie vers seedwy.com`.

### Task 6: Déploiement à la racine et bascule du serveur

**Files:**
- Modify: `scripts/deployer-vps.sh` (dossier distant `site/` : `site/releases/<horodatage>/`, lien
  `site/current`, `--link-dest=/site/current/` seulement s'il existe déjà — premier envoi sans)
- Modify: `deploy/seedwy.caddy` (racine du site = `/srv/seedwy/site/current` ; plus de redirection `/` →
  `/cours/` ; `redir /cours /cours/ 308` gardé ; cache long `/_astro/*` et `/cours/fonts/*` ; revalidation
  `*.html`, `*/`, `*.json`, `/rss.xml` ; type du manifeste `/cours/manifest.webmanifest` ; `try_files` ;
  `handle_errors` 404 → `/404.html`)
- Create: `src/pages/404.astro` (mise en page du portail, liens vers l'accueil et les cours)
- Modify: `TODO.md` (Hébergement), mémoire `hebergement-github-pages.md`

- [ ] **Step 1:** contrôles complets + e2e + `pnpm verifier-diaporamas` verts ; contrôle vie privée ;
  **push** sur main (première publication du bloc). La CI déploie dans `site/` (rien ne change encore pour
  les visiteurs) et publie la redirection sur GitHub Pages.
- [ ] **Step 2:** vérifier que la CI est verte et que `site/current` existe (`rsync --list-only` de la CI ou
  journal du job).
- [ ] **Step 3 (auteur) :** l'auteur exécute, avec les commandes fournies par Claude : copie de l'ancien
  `/srv/caddy-sites/seedwy.caddy` en `.bak`, installation du nouveau, `caddy validate`, `caddy reload` (commande
  de rechargement de la mémoire `hebergement-github-pages`). Retour arrière : remettre le `.bak` et recharger.
- [ ] **Step 4:** vérifier en ligne : `https://seedwy.com/` (accueil), `/blog/`, `/rss.xml`, `/cours/`,
  une leçon, son diaporama, une page inexistante (404), `https://www.seedwy.com/` (redirection),
  et une ancienne adresse `https://thibaut-d.github.io/cours/6e/…` (redirection vers seedwy.com).
- [ ] **Step 5:** retirer les tâches GitHub Pages du workflow (`configure-pages`, `upload-pages-artifact`,
  job `deploy`, permissions Pages) ; `scripts/redirection-pages.mjs` reste dans le dépôt pour mémoire.
  GitHub garde en ligne le dernier déploiement (la redirection) tant que Pages reste activé : dire à l'auteur
  qu'il peut le laisser ainsi, et supprimer l'ancien dossier `/srv/seedwy/cours/` quand il veut.
- [ ] **Step 6:** Commit + push `Publication : seedwy.com servi en entier depuis la racine ; GitHub Pages retiré`.
