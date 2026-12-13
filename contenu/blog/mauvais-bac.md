---
titre: 'Pourquoi cette pièce a-t-elle fini dans le mauvais bac ?'
date: '2026-12-13T12:00:01+01:00'
extrait: 'Combien de séries faudra-t-il relancer pour comprendre une seule erreur de tri ? Cela dépend en partie de ce qu’on a pensé à dessiner sur l’écran de l’opératrice.'
categorie: article
etiquettes: [Robotique, Conception, Communication visuelle]
auteur: Thibaut Deveraux
image: ./mauvais-bac/couverture.webp
---

L’opératrice vient de retirer une rondelle du bac des pièces conformes. Elle la tourne dans sa main. Une fente traverse le métal, du trou jusqu’au bord. « Si je relance la série, qu’est-ce qui me dit que cela ne va pas recommencer ? »

En réunion de conception, j’aurais facilement pensé à lui montrer combien de pièces le robot avait triées et si la série était terminée. Maintenant, j’essaie de prendre sa place. J’ai la rondelle dans la main. Le voyant est vert. J’appelle la maintenance. La première question qu’on me pose est toute simple : « Tu peux me montrer ce qui s’est passé ? » Je regarde l’écran. Qu’est-ce que je peux montrer ?

C’est par ce déplacement du regard que je commencerais la conception du service. L’aménagement de l’écran relève du **design d’expérience utilisateur**, souvent appelé UX. Le **design de service** invite à suivre l’opératrice un peu plus loin : que pourra-t-elle transmettre à la maintenance ? Et de quoi auront-elles besoin, toutes les deux, pour expliquer au client pourquoi la série peut reprendre ?

J’ai rencontré ces questions en concevant des moyens d’essai et des interfaces de rejeu. Pour les explorer, imaginons un petit atelier où un robot trie des rondelles.

Les rondelles avancent par deux sur un tapis. Une caméra photographie la paire. Le logiciel examine chaque rondelle et choisit son bac. Un peu plus loin, le tapis s’arrête le temps qu’une pince prenne et dépose les deux pièces, l’une après l’autre. C’est le geste du robot qu’on appelle **pick-and-place**.

<figure>

![Vue de dessus. Le tapis avance vers la droite. La caméra inspecte les deux rondelles avant leur arrivée sous la pince. Le bac de rebut se trouve au-dessus du tapis, le bac conforme en dessous.](./mauvais-bac/cellule.svg)

<figcaption>Suivez la fente. Elle permet de reconnaître la même rondelle au contrôle, sous la pince et dans un bac.</figcaption>
</figure>

## Tout est au vert

En réunion de conception, le premier dessin de l’écran semblait suffisant. On pouvait voir d’un coup d’œil si la série était terminée et si le robot était prêt pour la suivante. Voici ce que l’opératrice y trouve, sa rondelle à la main.

![Écran de suivi du lot 8. Six rondelles inspectées, cinq verdicts conformes, un verdict de rebut. Dernier verdict conforme, robot prêt, aucune alarme.](./mauvais-bac/suivi.svg)

Six inspections, un verdict de rebut. Le dernier verdict concerne la dernière rondelle examinée. Le voyant « prêt » indique que le robot a terminé son mouvement. Il aurait pu prendre la mauvaise pièce, la déposer sans encombre et revenir exactement dans cet état. **Qui a vu ce qui est tombé dans chaque bac ?**

Imaginons que l’enquête s’arrête à cet écran. La maintenance peut relancer des paires en espérant revoir le défaut. Que décider si les dix suivantes passent bien ? Pour livrer la série, l’atelier pourrait demander à quelqu’un de revérifier à la main le contenu du bac conforme. Une personne ferait alors à chaque lot le contrôle qu’on voulait automatiser. Si cette précaution devait durer, le client pourrait aussi renoncer à la cellule.

## Revenir aux six rondelles

Me mettre à sa place m’a donné une hypothèse. Dans un atelier réel, je lui demanderais de me raconter le dernier incident et de me montrer ce qu’elle a fait. Peut-être que sa première difficulté a été de retrouver le bon lot. Peut-être aussi que la personne qui autorise la reprise travaille dans un autre atelier et doit pouvoir consulter les mêmes images.

Dans notre exemple, l’opératrice avait vidé les bacs avant ce petit lot d’essai. Elle sait que les six rondelles sont passées entre 10 h 14 et 10 h 15. Sur la seconde maquette, elle peut revenir à cette minute et parcourir les trois photos de paires. Une seule rondelle présente la fente qu’elle tient sous les yeux. Elle ouvre cette photo.

Les lettres A et B sont ajoutées au dessin. Sur le métal, il n’y a aucun numéro. À la deuxième image, le cadre en pointillé indique la pièce visée. Regardez maintenant les deux doigts de la pince, qu’on appelle les **mors**. Quelle rondelle tiennent-ils ?

<figure>

![Rejeu de la dernière paire. Au contrôle, A est fendue et destinée au rebut, B est intacte et destinée au bac conforme. Au premier cycle, la cible en pointillé entoure A et les mors pleins entourent B. Une vue du dessus montre B déposée au rebut, A encore sur le tapis. Au second cycle, la même vue montre A déposée dans le bac conforme.](./mauvais-bac/rejeu.svg)

<figcaption>Le cadre en pointillé vient de l’ordre de prise. Les mors en trait plein et les pièces viennent des images. Comparez-les avant de poursuivre.</figcaption>
</figure>

**Première prise.** La caméra a bien repéré la fente sur A. Le logiciel a demandé au robot de prendre A et de la déposer au rebut. Mais entre les mors, on voit B, la rondelle intacte. C’est elle qui tombe dans le rebut. A reste sur le tapis.

**Seconde prise.** La pince se centre sur la seule rondelle qui reste. Le logiciel s’attend à trouver B et a déjà choisi son bac. Il envoie donc la pince vers les pièces conformes, sans refaire l’inspection. En suivant la fente jusqu’à ce bac, l’opératrice reconnaît A.

## Un essai de moins à refaire

Quand la maintenance arrive, l’opératrice arrête le rejeu sur les mors fermés. L’équipe peut consacrer le prochain essai à la prise. Elle s’épargne une série de tests sur la caméra puisque la photo et le verdict montrent qu’elle a bien repéré cette fente. C’est ce que l’**observabilité** apporte ici. On peut retrouver le geste qui a posé problème, même une fois le tapis vide.

Reste à savoir pourquoi la pince s’est décalée. A-t-elle reçu le signal trop tard pendant l’approche ? Le logiciel a-t-il mal estimé la distance parcourue par le tapis avant l’arrêt ? A-t-on mal fait correspondre un point de l’image à un point que le robot peut atteindre ?

Je commencerais avec le tapis arrêté. Je tracerais une croix visible sur la photo et je demanderais au robot d’en toucher le centre. Si la pince arrive à côté, on peut déjà examiner comment le logiciel traduit un point de la photo en position sur le tapis.

Puis je remettrais le tapis en marche pour mesurer la distance réellement parcourue avant l’arrêt. Je noterais sur une même horloge l’arrêt du tapis, le signal de prise et la fermeture des mors. On pourrait ainsi comparer le déplacement prévu au déplacement mesuré, puis le moment demandé au moment du geste.

## Dessiner cette page avant d’écrire le logiciel

En revue de maquette, je demanderais à quelqu’un de dessiner ce que l’opératrice devra voir au moment de la prise. Essayez avec ces deux cadrages du même instant.

<figure>

![En gros plan, les mors tiennent une rondelle intacte. En plan large, on voit aussi la rondelle fendue restée à droite sur le tapis.](./mauvais-bac/cadrage.svg)

<figcaption>Le gros plan suffit pour vérifier que la pince tient une pièce. Pour vérifier où est restée sa voisine, il faut élargir le cadre.</figcaption>
</figure>

On peut faire le même exercice pour chaque question de l’opératrice, avant de choisir les données à garder.

- **Comment retrouver son lot ?** Garder ensemble les captures, le début et la fin du lot, assez longtemps pour qu’elle puisse revenir du bac à l’écran.
- **Qu’a vu la caméra ?** Conserver la photo d’origine et la zone examinée pour chaque rondelle. Elle pourra regarder la fente même si le verdict est contesté.
- **Qu’a demandé le logiciel ?** Relier chaque verdict à l’ordre de prise, à sa position prévue et au bac commandé. Garder ce lien quand on passe au second cycle.
- **Qu’a pris la pince ?** Cadrer assez large pour voir les deux rondelles avant la fermeture et celle qui reste après. Dater images et ordres sur une horloge commune pour superposer le bon ordre au bon geste.
- **Où la pièce est-elle tombée ?** Prévoir une vue qui distingue les deux bacs au moment où les mors s’ouvrent. Si la dépose reste hors champ, la dernière case ne pourra afficher que le bac demandé.

## Quand relancer la série ?

Après correction, je proposerais à l’opératrice de changer la rondelle fendue de place sur plusieurs paires. Pour chaque passage, le client pourrait vérifier avec elle quelle pièce la pince a saisie, puis dans quel bac elle est tombée. Ensemble, ils pourraient décider si les essais suffisent pour reprendre.

C’est un **audit** à la portée du client. Il peut suivre lui-même la fente d’une image à l’autre et juger la correction sur pièces. Pour que l’équipe gagne ce temps au dépannage et que le client puisse lui faire confiance, il a fallu prendre une décision bien plus tôt, quand on pouvait encore élargir le champ de la caméra d’un trait de crayon.

« Le jour où l’utilisateur aura la mauvaise pièce dans la main, qu’aimerait-il pouvoir vérifier ? »
