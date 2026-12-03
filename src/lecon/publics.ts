export type CycleId = 'primaire' | 'college' | 'lycee';
export type Sorte = 'classe' | 'cycle' | 'apart';

type Public = { id: string; libelle: string; sorte: Sorte; cycle?: CycleId; libelleAnglais?: string | undefined };

const classe = (id: string, libelle: string, cycle: CycleId, libelleAnglais?: string) =>
  ({ id, libelle, sorte: 'classe', cycle, libelleAnglais }) as const;
const cycleEntier = (id: string, libelle: string, libelleAnglais?: string) =>
  ({ id, libelle, sorte: 'cycle', libelleAnglais }) as const;
const apart = (id: string, libelle: string, libelleAnglais?: string) =>
  ({ id, libelle, sorte: 'apart', libelleAnglais }) as const;

export const PUBLICS = [
  cycleEntier('primaire', 'Primaire', 'Primary'),
  classe('cp', 'CP', 'primaire'),
  classe('ce1', 'CE1', 'primaire'),
  classe('ce2', 'CE2', 'primaire'),
  classe('cm1', 'CM1', 'primaire'),
  classe('cm2', 'CM2', 'primaire'),
  cycleEntier('college', 'Collège', 'Middle school'),
  classe('6e', '6e', 'college', '6e (France)'),
  classe('5e', '5e', 'college', '5e (France)'),
  classe('4e', '4e', 'college', '4e (France)'),
  classe('3e', '3e', 'college', '3e (France)'),
  cycleEntier('lycee', 'Lycée', 'High school'),
  classe('2de', '2de', 'lycee', '2de (France)'),
  classe('1re', '1re', 'lycee', '1re (France)'),
  classe('tle', 'Terminale', 'lycee', 'Terminale (France)'),
  cycleEntier('superieur', 'Supérieur', 'Higher education'),
  apart('professeurs', 'Professeurs', 'Teachers'),
  apart('tout-public', 'Tout public', 'Everyone'),
] as const satisfies readonly Public[];

export type PublicId = (typeof PUBLICS)[number]['id'];

export const IDS_PUBLICS = PUBLICS.map((p) => p.id) as [PublicId, ...PublicId[]];

export function trouverPublic(id: PublicId): Public {
  return PUBLICS.find((p) => p.id === id)!;
}

/** Jeu d'objectifs de longueur qui s'applique à ce public (le primaire suit ceux du collège). */
export function objectifsDe(id: PublicId): 'college' | 'lycee' | 'superieur' {
  const p = trouverPublic(id);
  const cycle = p.sorte === 'classe' ? p.cycle : id;
  if (cycle === 'primaire' || cycle === 'college') return 'college';
  if (cycle === 'lycee') return 'lycee';
  return 'superieur';
}

/** Libellé d'un public dans la langue du site (anglais : `libelleAnglais`, sinon le libellé français). */
export function libellePublic(id: PublicId, langue: 'fr' | 'en'): string {
  const p = trouverPublic(id);
  return langue === 'en' ? (p.libelleAnglais ?? p.libelle) : p.libelle;
}
