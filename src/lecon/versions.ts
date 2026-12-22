import type { Langue } from '../lib/libelles';
import type { Lecon } from './schema';
import { imagesEnSavoirPlus } from '../lib/en-savoir-plus';

export type { Langue };

export type Version = { id: string; data: Lecon };

export type GroupeLecon = {
  /** Identifiant du dossier de la leçon, sans le dernier segment (`lecon`, `lecon.fr`…). */
  dossier: string;
  slug: string;
  versions: Partial<Record<Langue, Version>>;
  /** La version de `lecon.yaml`. */
  principale: Version;
};

function dossierDe(id: string): string {
  const i = id.lastIndexOf('/');
  return i < 0 ? '' : id.slice(0, i);
}

/** Regroupe les fichiers d'un même dossier ; la langue d'une version est celle que déclare son contenu. */
export function grouperVersions(entrees: Version[]): GroupeLecon[] {
  const parDossier = new Map<string, Version[]>();
  for (const e of entrees) {
    const dossier = dossierDe(e.id);
    parDossier.set(dossier, [...(parDossier.get(dossier) ?? []), e]);
  }
  const groupes: GroupeLecon[] = [];
  for (const [dossier, membres] of parDossier) {
    const principale = membres.find((m) => m.id.slice(dossier.length + 1) === 'lecon');
    if (!principale) continue; // une traduction sans version principale : repérée par la validation
    const versions: Partial<Record<Langue, Version>> = {};
    for (const m of membres) versions[m.data.langue] = m;
    const segments = dossier.split('/');
    groupes.push({ dossier, slug: segments[segments.length - 1] ?? dossier, versions, principale });
  }
  return groupes;
}

/** Chemin relatif à la base du site : le français sans préfixe, l'anglais sous `en/`. */
export function adresse(data: Lecon, slug: string, langueSite: Langue): string {
  const chemin = `${data.public}/${data.matiere}/${slug}/`;
  return langueSite === 'en' ? `en/${chemin}` : chemin;
}

type Etiquettes = { x: number; y: number }[] | undefined;
type Image = { fichier?: string; aGenerer?: string; etiquettes?: Etiquettes } | undefined;

function comparerImage(lieu: string, p: Image, t: Image, messages: string[]): void {
  if (!p && !t) return;
  if (!p || !t) {
    messages.push(`${lieu} : image présente d'un seul côté`);
    return;
  }
  if (t.aGenerer !== undefined) messages.push(`${lieu} : une traduction ne peut pas contenir d'image à générer`);
  else if (p.fichier !== t.fichier) messages.push(`${lieu} : image « ${t.fichier} » au lieu de « ${p.fichier} »`);
  const ep = p.etiquettes ?? [];
  const et = t.etiquettes ?? [];
  if (ep.length !== et.length) {
    messages.push(`${lieu} : ${et.length} étiquettes au lieu de ${ep.length}`);
  } else if (ep.some((e, i) => e.x !== et[i]!.x || e.y !== et[i]!.y)) {
    messages.push(`${lieu} : étiquettes à d'autres positions`);
  }
}

/** Écarts de structure entre la version principale et une traduction (vide si alignées). */
export function aligner(principale: Lecon, traduction: Lecon): string[] {
  const messages: string[] = [];
  if (!principale.introduction !== !traduction.introduction) messages.push("introduction présente d'un seul côté");
  comparerImage('illustration de tête', principale.illustration, traduction.illustration, messages);
  if (!principale.tp !== !traduction.tp) messages.push("TP présent d'un seul côté");
  for (const champ of ['public', 'matiere', 'ordre', 'statut', 'approfondissementsReplies'] as const) {
    if (principale[champ] !== traduction[champ]) {
      messages.push(`${champ} : « ${traduction[champ]} » au lieu de « ${principale[champ]} »`);
    }
  }
  if (principale.sujets.join(',') !== traduction.sujets.join(',')) {
    messages.push(`sujets : « ${traduction.sujets.join(', ')} » au lieu de « ${principale.sujets.join(', ')} »`);
  }
  const matieresAssociees = (lecon: Lecon) => (lecon.matieresAssociees ?? []).map(({ matiere }) => matiere).join(',');
  if (matieresAssociees(principale) !== matieresAssociees(traduction)) {
    messages.push('matières associées différentes');
  }
  if (principale.chapitres.length !== traduction.chapitres.length) {
    messages.push(`chapitres : ${traduction.chapitres.length} au lieu de ${principale.chapitres.length}`);
  }
  const nb = Math.min(principale.chapitres.length, traduction.chapitres.length);
  for (let ic = 0; ic < nb; ic++) {
    const cp = principale.chapitres[ic]!;
    const ct = traduction.chapitres[ic]!;
    const n = ic + 1;
    if (!cp.introduction !== !ct.introduction) messages.push(`chapitre ${n} : introduction présente d'un seul côté`);
    if (!cp.formule !== !ct.formule) messages.push(`chapitre ${n} : formule présente d'un seul côté`);
    if (!cp.questions !== !ct.questions || (cp.questions?.length ?? 0) !== (ct.questions?.length ?? 0)) {
      messages.push(`chapitre ${n} : ${ct.questions?.length ?? 0} questions au lieu de ${cp.questions?.length ?? 0}`);
    } else {
      cp.questions?.forEach((q, i) => comparerImage(`chapitre ${n}, question ${i + 1}`, q.image, ct.questions![i]!.image, messages));
    }
    if (cp.cartes.length !== ct.cartes.length) {
      messages.push(`chapitre ${n} : ${ct.cartes.length} cartes au lieu de ${cp.cartes.length}`);
      continue;
    }
    cp.cartes.forEach((a, i) => {
      const b = ct.cartes[i]!;
      const lieu = `chapitre ${n}, carte ${i + 1}`;
      if (a.identifiant !== b.identifiant) messages.push(`${lieu} : identifiant différent entre les langues`);
      if (a.picto !== b.picto) messages.push(`${lieu} : picto « ${b.picto ?? ''} » au lieu de « ${a.picto ?? ''} »`);
      for (const champ of ['simulation', 'code'] as const) {
        if (a[champ] !== b[champ]) messages.push(`${lieu} : ${champ} différent entre les langues`);
      }
      for (const champ of ['phrases', 'points', 'formule', 'formuleTex', 'motCle', 'enSavoirPlus'] as const) {
        if (!a[champ] !== !b[champ]) messages.push(`${lieu} : ${champ} présent d'un seul côté`);
      }
      comparerImage(lieu, a.image, b.image, messages);
      comparerImage(`${lieu}, exemple`, a.exemple?.image, b.exemple?.image, messages);
      if (a.exemple && b.exemple && a.exemple.avant !== b.exemple.avant) messages.push(`${lieu} : ordre de l’exemple différent`);
      const ia = imagesEnSavoirPlus<Image & object>(a);
      const ib = imagesEnSavoirPlus<Image & object>(b);
      for (let k = 0; k < Math.max(ia.length, ib.length); k++) comparerImage(`${lieu}, en savoir plus${k > 0 ? `, schéma ${k + 1}` : ''}`, ia[k], ib[k], messages);
    });
  }
  return messages;
}
