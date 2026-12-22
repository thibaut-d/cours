# cours

Site statique de cours illustrés, pensé pour une lecture facile (dyslexie) : phrases courtes, mots-clés,
images. Publié sur GitHub Pages sous `/cours`. Construit avec Astro.

## Lancer

```
pnpm install
pnpm dev      # serveur de développement
pnpm build    # construit dist/
pnpm test     # tests unitaires
pnpm e2e      # tests de bout en bout sur un site temporaire, dist/ reste intact
pnpm capture /cours/ /cours/en/   # captures du dernier build à 390 et 1 280 px
pnpm copies   # inventaire des copies de travail Git, sans suppression
pnpm copies --tailles   # estime aussi le volume propre à chaque copie
pnpm cache:images       # simule l’entretien du cache des images
pnpm retours            # liste les retours privés des lecteurs, avec le fichier et la ligne de la carte, et le remplissage de la base (via SSH)
pnpm retours traiter 12 # marque le retour n° 12 comme traité
pnpm retours supprimer 12     # efface le retour n° 12, à la demande de l’auteur
pnpm retours supprimer 12-15  # efface les retours n° 12 à 15
```

En développement, Astro charge les images des fiches consultées à la demande. Pour un build local
sans brouillons, seules les images référencées par les leçons visibles et leurs traductions sont
importées pour les cours. Pour reproduire la publication avec les brouillons, utiliser
`pnpm exec cross-env APERCU=1 pnpm build`. Les deux commandes écrivent dans `dist/`.

Pour vérifier une modification sans reconstruire le site, lance `pnpm capture --dev /cours/`.
Cette commande utilise le port local 4321 et s’arrête après les captures. La version statique
choisit un port libre. Les images se trouvent sous `captures/`, dans un dossier par lancement.
Pour examiner séparément les pages d’essai, `pnpm build:essai` les écrit dans `dist-essai/`.

## Entretenir le cache d’images

Après un grand remplacement d’images, choisis un moment où aucun serveur ni build n’utilise
cette copie ou son cache. `pnpm cache:images` mesure la place récupérable. Pour effectuer le retrait,
lance `pnpm cache:images --nettoyer`. Chaque commande construit le site complet dans un dossier
temporaire, brouillons inclus. Prévois la place d’une construction complète en plus de `dist/`.

Seules les variantes locales de plus de 24 heures absentes du site complet et du dernier `dist/`
sont concernées. Les originaux, les fichiers partagés et les entrées modifiées en cours de vérification
restent en place. Astro peut recréer une variante si une ancienne version de la leçon revient.

## Adresse publique

https://thibaut-d.github.io/cours/ : mis à jour automatiquement à chaque push sur `main`
(vérifications, tests, puis publication). Pendant la phase de relecture, les brouillons sont publiés aussi
(`APERCU: '1'` dans `.github/workflows/publier.yml`) pour être relus en direct sur le site.

## Écrire une leçon

Un dossier `contenu/<public>/<matiere>/<lecon>/` avec un `lecon.yaml`. Le champ `public` dit à qui s'adresse la
leçon (une classe, un cycle, `professeurs` ou `tout-public`) ; la page d'accueil la classe par matière et la
filtre par public. Détails dans [AGENTS.md](AGENTS.md) § 6.

## Relire un brouillon sur téléphone

```
pnpm apercu
```

Lance le serveur sur le réseau local, brouillons inclus. Astro affiche une ligne « Network » : sur le téléphone
(même Wi-Fi), ouvre `http://<IP-du-PC>:4321/cours/`.

## Pour les agents

Voir [AGENTS.md](AGENTS.md).
