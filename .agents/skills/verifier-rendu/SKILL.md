---
name: verifier-rendu
description: Préparer une capture, un aperçu Astro ou une vérification visuelle des cours sans perturber les autres sessions.
---

# Vérifier le rendu du site

Depuis la racine, suivre les contrôles du [contrat commun](../../../AGENTS.md) pour le périmètre concerné.

- Pour une relecture, réutiliser le `dist/` de la version voulue. Lancer par exemple
  `pnpm capture /cours/ /cours/en/` pour les deux largeurs de chaque page. Les captures vont dans
  `captures/`. Si la page vient de changer et exige Astro dev, utiliser `pnpm capture --dev /cours/`.
  Le navigateur et le serveur local se ferment à la fin du lot, y compris sur erreur.
- Avant tout démarrage interactif, vérifier `pnpm exec astro dev status` et les ports occupés.
  Ne pas contourner le verrou, forcer le remplacement ou essayer des ports successifs. Ne jamais arrêter
  un processus d’une autre session, même ancien. Si le serveur appartient à une autre session,
  préférer une capture statique ou travailler dans une copie isolée.
- Réserver `pnpm dev`, `pnpm apercu` (réseau local) et `pnpm preview` aux besoins interactifs.
  Les garder au premier plan. La limite de 15 minutes pour les agents reconnus est un filet de sécurité.
  Fermer ses propres processus dès la fin du travail et vérifier la libération des ports, même après
  un échec ou une interruption. Dans un script, fermer pages, navigateur et serveur dans `finally`.
- Enchaîner les contrôles du § 9. Éviter les builds simultanés et les serveurs détachés.
  `pnpm e2e` construit son site d’essai une seule fois dans un dossier temporaire et garde `dist/`
  intact. Ne pas intercaler de `pnpm build:essai` et ne pas reconstruire le site après les tests.
- Conserver les caches Astro et Vite entre les sessions. Réserver [l’entretien des images](../../../README.md#entretenir-le-cache-dimages)
  aux remplacements importants, hors serveur ou construction sur le même cache. La commande
  `pnpm cache:images` simule le retrait. Le `dist/` local seul omet les brouillons.
