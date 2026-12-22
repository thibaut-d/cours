import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyserRetours,
  hoteSur,
  messageEchec,
  messageSuppression,
  numeroSur,
  plageSure,
  presenter,
  presenterCompte,
  type Retour,
} from '../src/retours/lecture';
import { chargerLecon, lieuCarte } from '../src/retours/lecons';

const racine = fileURLToPath(new URL('..', import.meta.url));
const contenu = resolve(racine, 'contenu');
const fichierHote = join(racine, 'prive', 'retours-hote.txt');
const COMMANDE_DISTANTE = 'sudo docker exec seedwy-retours python3 -B /app/retours.py';

function echec(message: string, code = 1): never {
  console.error(message);
  process.exit(code);
}

function lireHote(): string {
  if (!existsSync(fichierHote)) {
    echec('Hôte SSH inconnu : créer le fichier prive/retours-hote.txt avec, sur une seule ligne, l’alias SSH du serveur.');
  }
  const hote = hoteSur(readFileSync(fichierHote, 'utf8'));
  if (hote === undefined) {
    echec('Le fichier prive/retours-hote.txt doit contenir un seul alias SSH, sans espace et ne commençant pas par « - ».');
  }
  return hote;
}

/** Lance le script du conteneur par SSH, et lève une erreur s'il échoue. */
function appeler(hote: string, argument: string): string {
  return execFileSync('ssh', ['-o', 'BatchMode=yes', '--', hote, `${COMMANDE_DISTANTE} ${argument}`], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024, // 10 000 retours de 1 000 caractères, en ASCII échappé
    timeout: 60_000,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
}

/** Comme `appeler`, mais un échec arrête tout. Rien de ce que SSH écrit n'est affiché : cela pourrait nommer l'hôte. */
function distant(hote: string, argument: string): string {
  try {
    return appeler(hote, argument);
  } catch (e) {
    const status = (e as { status?: number | null }).status;
    echec(messageEchec(status, argument));
  }
}

const [commande, numero, ...reste] = process.argv.slice(2);

if (commande === undefined) {
  const hote = lireHote();
  let brut: unknown;
  try {
    brut = JSON.parse(distant(hote, 'lister'));
  } catch {
    echec('La réponse du serveur n’est pas du JSON valide.');
  }
  let analyse: ReturnType<typeof analyserRetours>;
  try {
    analyse = analyserRetours(brut);
  } catch {
    echec('La réponse du serveur n’a pas la forme attendue.');
  }
  console.log(
    presenter(
      analyse.retours,
      (r: Retour) => chargerLecon(contenu, r),
      (r, ancre) => lieuCarte(contenu, r, ancre),
    ),
  );
  if (analyse.ignores > 0) console.log(`\n${analyse.ignores} retour(s) mal formé(s) ignoré(s).`);
  console.log(`\n${presenterCompte(() => appeler(hote, 'compter'))}`);
} else if (commande === 'traiter' && reste.length === 0) {
  const n = numeroSur(numero);
  if (n === undefined) echec('Usage : pnpm retours traiter <numéro> (entier strictement positif).', 2);
  distant(lireHote(), `traiter ${n}`);
  console.log(`Retour ${n} marqué comme traité.`);
} else if (commande === 'supprimer' && reste.length === 0) {
  const plage = plageSure(numero);
  if (plage === undefined) {
    echec('Usage : pnpm retours supprimer <n> ou <n>-<m> (entiers strictement positifs, m au moins égal à n).', 2);
  }
  const message = messageSuppression(distant(lireHote(), `supprimer ${plage}`));
  if (message === undefined) echec('Réponse inattendue du serveur : vérifier avec `pnpm retours` ce qui a été supprimé.');
  console.log(message);
} else {
  echec('Usage : pnpm retours | pnpm retours traiter <n> | pnpm retours supprimer <n> ou <n>-<m>', 2);
}
