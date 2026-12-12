import type { Lecon } from './schema';

export type EntreeLecon = { id: string; data: Lecon };

export function matieresDe(lecon: Lecon): { matiere: string; libelle: string }[] {
  return [{ matiere: lecon.matiere, libelle: lecon.matiereLibelle }, ...(lecon.matieresAssociees ?? [])];
}

export function slugLecon(id: string): string {
  const segments = id.split('/');
  return segments[segments.length - 2] ?? id;
}

/** Un message par matière dont les leçons d'une même langue n'ont pas toutes le même libellé. */
export function libellesIncoherents(lecons: EntreeLecon[]): string[] {
  const libelles = new Map<string, Set<string>>();
  for (const l of lecons) {
    for (const { matiere, libelle } of matieresDe(l.data)) {
      const cle = `${l.data.langue}/${matiere}`;
      const deja = libelles.get(cle) ?? new Set<string>();
      deja.add(libelle);
      libelles.set(cle, deja);
    }
  }
  return [...libelles]
    .filter(([, ensemble]) => ensemble.size > 1)
    .map(([cle, ensemble]) => [cle.split('/'), ensemble] as const)
    .map(([[langue, matiere], ensemble]) => `matière « ${matiere} »${langue === 'fr' ? '' : ` (${langue})`} : libellés différents ${[...ensemble].map((x) => `« ${x} »`).join(', ')}`);
}
