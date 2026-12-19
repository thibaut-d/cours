# Le robot, le palet et la prévision

## Ce que le lecteur peut décider

L’image de départ montre la tige du bras, le palet, le bloc fixe et la cible. Pousser tout droit paraît judicieux si on regarde seulement les deux premiers gestes. Le centre du palet sera alors à 12 cm de la cible. Le détour l’amène à une distance de √160 cm, environ 12,65 cm. Une troisième poussée directe rencontre la zone interdite. La prévision s’arrête à cette position avec un coût de 10 + 20 = 30 cm. La table refuse le geste et maintient le palet à sa dernière position admise.

La caméra simulée mesure une dérive de 1 cm après deux poussées vers le haut avec une déviation de 0,5 cm par geste. Le lecteur peut reprendre le calcul depuis (4, 5). Pour rejoindre la hauteur de 4 cm, le plan corrigé commence par une commande latérale de −1 cm. Le simulateur ajoute toujours sa dérive. La hauteur observée vaut 4,5 cm.

## Ce qui a changé à la relecture

Une relecture indépendante a vérifié les deux versions, les publications et les dix images. La table distingue le trajet conseillé du choix du lecteur. Elle explique le blocage si les trois trajets sont interdits. La fiche de PlaNet explicite les données du calcul pour les lecteurs sans la simulation. La comparaison de V-JEPA 2-AC distingue la distance L1 publiée du carré d’un écart de hauteur. L’exemple de Dreamer 4 ne demande plus d’observer un rebond que la table ne simule pas.

## Vérifications et limites

- Les 113 calculs ont chacun été confrontés à PyTorch sur vingt couples de paramètres. Les 2 260 comparaisons concordent, dont 180 dans le nouveau chapitre. Cela contrôle les opérations pédagogiques, sans reproduire les entraînements des publications.
- Les tests du palet portent sur le changement de trajet, la frontière incluse dans la zone interdite, la dérive, la correction et les positions admises. La règle discrète vérifie les positions en fin de geste. Elle ne modélise ni les forces ni le mouvement continu du bras.
- Les deux langues ont été contrôlées dans Chromium à 320, 390, 768 et 1 280 px. La photo et les figures fixes se chargent aussi sans JavaScript. Les tests axe du nouveau chapitre en clair et sombre n’ont signalé aucune violation des règles exécutées. Les 435 diapositives en français et 425 en anglais ne présentent pas de débordement en émulation d’impression.
- La relecture de l’auteur et les retours des lecteurs restent à recueillir.
