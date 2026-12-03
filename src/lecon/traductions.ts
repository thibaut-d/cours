import { aligner, type Version } from './versions';

export type ProblemeFichier = { id: string; message: string };

function dossierDe(id: string): string {
  const i = id.lastIndexOf('/');
  return i < 0 ? '' : id.slice(0, i);
}

/** Suffixe de langue d'un fichier de traduction (`lecon.fr` → `fr`), `null` pour `lecon`. */
function suffixe(id: string): string | null {
  const nom = id.slice(dossierDe(id).length + 1);
  return nom === 'lecon' ? null : nom.replace(/^lecon\./, '');
}

/** Contrôles propres aux traductions d'un même dossier ; chaque problème est rattaché à son fichier. */
export function controlerTraductions(entrees: Version[]): ProblemeFichier[] {
  const parDossier = new Map<string, Version[]>();
  for (const e of entrees) parDossier.set(dossierDe(e.id), [...(parDossier.get(dossierDe(e.id)) ?? []), e]);
  const problemes: ProblemeFichier[] = [];
  for (const membres of parDossier.values()) {
    const principale = membres.find((m) => suffixe(m.id) === null);
    for (const t of membres) {
      const sfx = suffixe(t.id);
      if (sfx === null) continue;
      if (!principale) {
        problemes.push({ id: t.id, message: 'pas de lecon.yaml dans ce dossier' });
        continue;
      }
      if (t.data.langue !== sfx) {
        problemes.push({ id: t.id, message: `langue « ${t.data.langue} » au lieu de « ${sfx} » (suffixe du fichier)` });
      }
      if (t.data.langue === principale.data.langue) {
        problemes.push({ id: t.id, message: `même langue « ${t.data.langue} » que lecon.yaml` });
        continue;
      }
      for (const m of aligner(principale.data, t.data)) problemes.push({ id: t.id, message: m });
    }
  }
  return problemes;
}
