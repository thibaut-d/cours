import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { leconSchema, type Lecon } from '../src/lecon/schema';
import { analyserRetours, hoteSur, numeroSur, presenter, type Retour } from '../src/retours/lecture';

const racine = fileURLToPath(new URL('..', import.meta.url));
const contenu = resolve(racine, 'contenu');
const fichierHote = join(racine, 'prive', 'retours-hote.txt');
const MOTIF_LECON = /^[a-z0-9-]{1,80}(\/[a-z0-9-]{1,80}){2}$/;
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
    if (status === 1 && argument.startsWith('traiter')) echec('Numéro inconnu ou déjà traité.');
    echec(`La commande distante a échoué${typeof status === 'number' ? ` (code ${status})` : ''} : connexion SSH ou service indisponible.`);
  }
}

/** La leçon de ce retour : parmi les `lecon*.yaml` de son dossier, celle dont la langue est la sienne. */
function charger(retour: Retour): Lecon | undefined {
  if (!MOTIF_LECON.test(retour.lecon)) return undefined;
  const dossier = resolve(contenu, retour.lecon);
  if (!dossier.startsWith(contenu + sep)) return undefined;
  try {
    for (const nom of readdirSync(dossier).sort()) {
      if (!/^lecon(\.[a-z-]+)?\.yaml$/.test(nom)) continue;
      const r = leconSchema.safeParse(parse(readFileSync(join(dossier, nom), 'utf8')));
      if (r.success && r.data.langue === retour.langue) return r.data;
    }
  } catch {
    // dossier absent ou fichier illisible : la leçon compte comme introuvable
  }
  return undefined;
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
  console.log(presenter(analyse.retours, charger));
  if (analyse.ignores > 0) console.log(`\n${analyse.ignores} retour(s) mal formé(s) ignoré(s).`);
} else if (commande === 'traiter' && reste.length === 0) {
  const n = numeroSur(numero);
  if (n === undefined) echec('Usage : pnpm retours traiter <numéro> (entier strictement positif).', 2);
  distant(lireHote(), `traiter ${n}`);
  console.log(`Retour ${n} marqué comme traité.`);
} else {
  echec('Usage : pnpm retours | pnpm retours traiter <numéro>', 2);
}
