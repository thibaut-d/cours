---
titre: "2026, l’année où l’IA a dépassé des spécialistes sur certaines tâches"
date: 2026-12-09
extrait: >-
  Sur certains problèmes de programmation, les meilleurs agents d’IA font désormais aussi bien que des
  spécialistes, et parfois mieux. Le bilan de novembre de METR montre où ce basculement a eu lieu.
categorie: article
etiquettes: [IA]
image: ./ia-annee-charniere-2026/couverture-comparaison.webp
imageEnTete: false
auteur: Thibaut Deveraux
brouillon: false
---

Dans la première illustration de son bilan de novembre, METR dessine un cercle vert. Il représente un
repère humain pour des tâches d’environ une journée de travail. En 2025, la silhouette de l’IA tient à
l’intérieur du cercle. En 2026, elle en déborde, surtout du côté de la programmation. Le dessin résume un
changement que les essais de METR permettent de voir.

<style>
  .comparaison-metr .profils-metr {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
    max-width: 29rem;
    margin-inline: auto;
    text-align: center;
  }
  .comparaison-metr .profil-metr {
    position: relative;
    overflow: hidden;
    aspect-ratio: 160 / 180;
    border-radius: 0.5rem;
  }
  .comparaison-metr .profil-metr img {
    position: absolute;
    width: 1175%; /* Figure originale de 1 880 px, fenêtre de 160 px. */
    max-width: none;
    height: auto;
    margin: 0;
  }
  .comparaison-metr .profil-2025 img {
    left: -43.75%;
    top: -178.33%;
  }
  .comparaison-metr .profil-2026 img {
    left: -415.625%;
    top: -182.78%;
  }
  .comparaison-metr .annee-metr {
    display: block;
    margin-bottom: 0.25rem;
    font-size: 1.25em;
  }
  .comparaison-metr .etat-metr {
    display: block;
    margin-top: 0.25rem;
    line-height: 1.35;
  }
  .comparaison-metr figcaption {
    margin-top: 1rem;
  }
</style>

<figure class="comparaison-metr">
<div class="profils-metr">
<div>
<strong class="annee-metr">2025</strong>
<div class="profil-metr profil-2025">

![La silhouette grise de l’IA tient dans le cercle vert qui représente le repère humain.](./ia-annee-charniere-2026/figure-metr.webp)

</div>
<strong class="etat-metr">Sous le repère humain</strong>
</div>
<div>
<strong class="annee-metr">2026</strong>
<div class="profil-metr profil-2026">

![La silhouette grise dépasse le cercle vert vers le haut, du côté de la programmation. Les zones hachurées indiquent l’incertitude.](./ia-annee-charniere-2026/figure-metr.webp)

</div>
<strong class="etat-metr">Au-dessus en programmation</strong>
</div>
</div>
<figcaption>

Profils illustratifs recadrés de la figure de METR, sous licence CC BY. [Voir la figure complète dans le bilan du 20 novembre 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/#overview).

</figcaption>
</figure>

## Là où le résultat se mesure

Imagine un concours où il faut trouver le meilleur résultat selon un score connu. L’agent écrit du code,
mesure son résultat et recommence. Sur quinze concours d’optimisation étudiés par METR, les meilleurs
modèles testés se classent typiquement devant **environ 96 à 98 % des participants humains**. Sur un
concours typique, une poignée de personnes font encore mieux. [Résultats détaillés de METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/#3a2-where-we-have-more-human-data-models-outperform-most-humans-on-verifiable-optimization-tasks-but-do-not-always-dominate-top-experts).

## Là où il faut juger

Choisir une piste de recherche demande un autre talent. Il faut décider ce qui mérite des semaines de travail
avant de savoir si l’idée était bonne. Dans les exercices de METR où les résultats ne donnent pas de retour
clair et rapide, les agents montrent un jugement moins sûr que celui des experts. [Bilan de METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/#overview).

C’est en ce sens que 2026 me paraît charnière. Sur certains problèmes techniques exigeants, on peut déjà
confier à un agent une tâche entière et lui voir obtenir un meilleur résultat que beaucoup de spécialistes.
Le choix du problème à résoudre reste, lui, une capacité à évaluer à part.
