# Restaurer la base des retours

À faire si la base est abîmée ou si des retours ont été effacés par erreur. Un agent ne lance ces commandes sur le
serveur qu’avec l’accord de l’auteur.

Chaque jour à 4 h 37 (UTC), cron copie la base dans `donnees/retours-AAAA-MM-JJ.db`. Les sept dernières copies sont
gardées, sur le même serveur : elles ne protègent pas de la perte du VPS.

**Ce que la restauration change :**

- Les retours reçus après la copie sont perdus.
- Les retours traités ou supprimés après la copie redeviennent présents, à traiter. Supprimer de nouveau ceux que
  l’auteur avait fait effacer.
- Pendant l’arrêt, un lecteur qui envoie un retour voit un message d’échec et garde son texte.

## Marche à suivre

Sur le serveur, dans l’ordre. S’arrêter à la première erreur.

1. Arrêter le service. L’entretien quotidien ne peut alors pas tourner non plus.

   ```sh
   cd /srv/seedwy-retours
   docker compose stop
   ```

2. Voir les copies, puis choisir la plus récente d’avant le problème.

   ```sh
   docker compose run --rm retours ls -l /donnees
   COPIE=retours-AAAA-MM-JJ.db
   ```

3. Contrôler la copie. La première commande doit afficher `ok`, la seconde le nombre de retours. Sinon, choisir une
   copie plus ancienne.

   ```sh
   docker compose run --rm retours python3 -c "import sqlite3; print(sqlite3.connect('file:/donnees/$COPIE?mode=ro', uri=True).execute('PRAGMA integrity_check').fetchone()[0])"
   docker compose run --rm -e RETOURS_BASE=/donnees/$COPIE retours python3 -B /app/retours.py compter
   ```

4. Mettre la base actuelle de côté, avec son journal s’il existe. Un vieux journal laissé en place pourrait abîmer la
   base restaurée.

   ```sh
   docker compose run --rm retours sh -c 'cd /donnees && for f in retours.db retours.db-journal; do if [ -e $f ]; then mv $f ecartee-$f; fi; done'
   ```

5. Mettre la copie à sa place, puis redémarrer.

   ```sh
   docker compose run --rm retours cp /donnees/$COPIE /donnees/retours.db
   docker compose start
   ```

6. Vérifier : le nombre doit être celui de l’étape 3. Depuis le poste de l’auteur, `pnpm retours` doit aussi répondre.

   ```sh
   docker exec seedwy-retours python3 -B /app/retours.py compter
   ```

7. Quand tout va bien, effacer la base mise de côté : elle contient des retours privés et rien ne la purge.

   ```sh
   docker compose run --rm retours sh -c 'rm -f /donnees/ecartee-retours.db*'
   ```
