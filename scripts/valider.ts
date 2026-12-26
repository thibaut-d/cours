import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { parse } from 'yaml';
import { avertissements } from '../src/lecon/avertissements';
import { libellesIncoherents, type EntreeLecon } from '../src/lecon/catalogue';
import { controlerExercices } from '../src/lecon/exercices';
import { imagesOrphelines } from '../src/lecon/images-orphelines';
import { controlerTraductions } from '../src/lecon/traductions';
import { leconSchema, type Lecon } from '../src/lecon/schema';
import { imagesEnSavoirPlus } from '../src/lib/en-savoir-plus';

const racine = process.env['CONTENU_DIR'] ?? 'contenu';

function trouverLecons(dossier: string): string[] {
  const trouves: string[] = [];
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) trouves.push(...trouverLecons(chemin));
    else if (/^lecon(\.[a-z-]+)?\.yaml$/.test(e.name)) trouves.push(chemin);
  }
  return trouves.sort();
}

function images(lecon: Lecon): string[] {
  const fichiers: string[] = [];
  if (lecon.illustration) fichiers.push(lecon.illustration.fichier);
  for (const chap of lecon.chapitres) {
    for (const c of chap.cartes)
      for (const img of [c.image, c.exemple?.image, ...imagesEnSavoirPlus(c)]) if (img && 'fichier' in img) fichiers.push(img.fichier);
    for (const q of chap.questions ?? []) if (q.image && 'fichier' in q.image) fichiers.push(q.image.fichier);
  }
  return fichiers;
}

function pictos(lecon: Lecon): string[] {
  return lecon.chapitres.flatMap((chap) => chap.cartes.flatMap((c) => (c.picto ? [c.picto] : [])));
}

if (!existsSync(racine)) {
  console.log(`Aucune leçon : le dossier « ${racine} » n'existe pas.`);
  process.exit(0);
}

const fichiers = trouverLecons(racine);
if (fichiers.length === 0) {
  console.log(`Aucune leçon sous « ${racine} ».`);
  process.exit(0);
}

// Images utilisées par l'ensemble des versions d'un dossier (une image sert à toutes les langues).
const imagesParDossier = new Map<string, string[]>();
for (const fichier of fichiers) {
  try {
    const r = leconSchema.safeParse(parse(readFileSync(fichier, 'utf8')));
    if (r.success) imagesParDossier.set(dirname(fichier), [...(imagesParDossier.get(dirname(fichier)) ?? []), ...images(r.data)]);
  } catch {
    // l'erreur de lecture est signalée dans la boucle principale
  }
}

let erreurs = 0;
let nbAvertissements = 0;
const valides: EntreeLecon[] = [];

for (const fichier of fichiers) {
  const nom = relative(racine, fichier).replaceAll('\\', '/');
  const problemes: string[] = [];
  let conseils: string[] = [];
  try {
    const brut: unknown = parse(readFileSync(fichier, 'utf8'));
    const r = leconSchema.safeParse(brut);
    if (!r.success) {
      for (const i of r.error.issues) problemes.push(`${i.path.join('.') || '(racine)'} : ${i.message}`);
    } else {
      if (r.data.tp && !existsSync(join('public', 'cours', 'tp', nom.split('/').at(-2)!, r.data.tp))) {
        problemes.push(`archive du TP introuvable : ${r.data.tp}`);
      }
      for (const f of images(r.data)) {
        if (!existsSync(join(dirname(fichier), f))) problemes.push(`image introuvable : ${f}`);
      }
      for (const o of imagesOrphelines(readdirSync(dirname(fichier)), imagesParDossier.get(dirname(fichier)) ?? [])) {
        problemes.push(`image utilisée par aucune carte (ligne « image: » perdue ?) : ${o}`);
      }
      for (const programme of r.data.chapitres.flatMap((chap) => chap.cartes.flatMap((c) => c.code ?? []))) {
        for (const f of [programme, programme.replace(/\.(py|cpp)$/, '.txt')]) {
          if (!existsSync(join(dirname(fichier), f))) problemes.push(`programme ou sortie introuvable : ${f}`);
        }
      }
      for (const p of pictos(r.data)) {
        if (!existsSync(join('public', 'cours', 'pictos', `${p}.svg`))) problemes.push(`pictogramme introuvable : public/cours/pictos/${p}.svg`);
      }
      conseils = avertissements(r.data);
      const ex = controlerExercices(r.data);
      problemes.push(...ex.erreurs);
      conseils.push(...ex.avertissements);
      valides.push({ id: nom.replace(/\.yaml$/, ''), data: r.data });
    }
  } catch (e) {
    problemes.push(`lecture impossible : ${(e as Error).message}`);
  }
  erreurs += problemes.length;
  nbAvertissements += conseils.length;
  if (problemes.length === 0 && conseils.length === 0) continue;
  console.log(nom);
  for (const p of problemes) console.log(`  ERREUR : ${p}`);
  for (const a of conseils) console.log(`  avertissement : ${a}`);
}

for (const p of controlerTraductions(valides)) {
  console.log(`${p.id}.yaml
  ERREUR : ${p.message}`);
  erreurs += 1;
}

for (const message of libellesIncoherents(valides)) {
  console.log(`ERREUR : ${message}`);
  erreurs += 1;
}

console.log(`\n${fichiers.length} leçon(s), ${erreurs} erreur(s), ${nbAvertissements} avertissement(s).`);
process.exit(erreurs > 0 ? 1 : 0);
