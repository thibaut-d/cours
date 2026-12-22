import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyserRetours, hoteSur, messageEchec, numeroSur, presenter, type Retour } from '../src/retours/lecture';
import { chargerLecon } from '../src/retours/lecons';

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

/** Lance le script du conteneur par SSH. Rien de ce que SSH écrit n'est affiché : cela pourrait nommer l'hôte. */
function distant(hote: string, argument: string): string {
  try {
    return execFileSync('ssh', ['-o', 'BatchMode=yes', '--', hote, `${COMMANDE_DISTANTE} ${argument}`], {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024, // 10 000 retours de 1 000 caractères, en ASCII échappé
      timeout: 60_000,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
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
  console.log(presenter(analyse.retours, (r: Retour) => chargerLecon(contenu, r)));
  if (analyse.ignores > 0) console.log(`\n${analyse.ignores} retour(s) mal formé(s) ignoré(s).`);
} else if (commande === 'traiter' && reste.length === 0) {
  const n = numeroSur(numero);
  if (n === undefined) echec('Usage : pnpm retours traiter <numéro> (entier strictement positif).', 2);
  distant(lireHote(), `traiter ${n}`);
  console.log(`Retour ${n} marqué comme traité.`);
} else {
  echec('Usage : pnpm retours | pnpm retours traiter <numéro>', 2);
}
