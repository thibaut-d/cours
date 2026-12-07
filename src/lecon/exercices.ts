import { analyserPhrase, decouperPhrase } from '../lib/grammaire';
import type { Lecon } from './schema';

const nbTrous = (phrase: string) => phrase.split('___').length - 1;

/** Contrôles des exercices et des phrases analysées d'une leçon. */
export function controlerExercices(lecon: Lecon): { erreurs: string[]; avertissements: string[] } {
  const erreurs: string[] = [];
  const avertissements: string[] = [];
  lecon.chapitres.forEach((chap, ic) => {
    const lieu = (rang: number) => `chapitre ${ic + 1} « ${chap.titre} », carte ${rang}`;
    const verifierAnalyse = (analyse: string | string[] | undefined, ou: string) => {
      if (analyse === undefined) return;
      for (const a of Array.isArray(analyse) ? analyse : [analyse]) {
        try {
          analyserPhrase(a);
        } catch (e) {
          erreurs.push(`${ou} : analyse invalide : ${(e as Error).message}`);
        }
      }
    };
    chap.cartes.forEach((c, i) => {
      const ou = lieu(i + 1);
      verifierAnalyse(c.analyse, ou);
      const items = c.exercices ?? [];
      if (items.length > 6) avertissements.push(`${ou} : ${items.length} exercices (6 au plus conseillés)`);
      if (items.length > 0 && !items[0]!.consigne) erreurs.push(`${ou} : le premier exercice n'a pas de consigne`);
      items.forEach((ex, k) => {
        const item = `${ou}, exercice ${k + 1}`;
        if (ex.phrase !== undefined && nbTrous(ex.phrase) > 1) erreurs.push(`${item} : plus d'un « ___ » dans la phrase`);
        if (ex.type === 'toucher') {
          try {
            const segs = decouperPhrase(ex.phrase);
            if (!segs.some((s) => s.juste)) erreurs.push(`${item} : aucun bouton juste (« * ») dans la phrase`);
            for (const s of segs) {
              if (s.bouton && s.texte.includes('*')) erreurs.push(`${item} : étoile mal placée dans le bouton « ${s.texte} »`);
            }
          } catch (e) {
            erreurs.push(`${item} : ${(e as Error).message}`);
          }
        } else if (ex.type === 'choisir') {
          if (!ex.choix.includes(ex.reponse)) erreurs.push(`${item} : la réponse « ${ex.reponse} » n'est pas dans les choix`);
        } else if (nbTrous(ex.phrase) === 0) erreurs.push(`${item} : phrase sans « ___ »`);
      });
    });
    chap.questions?.forEach((q, i) => verifierAnalyse(q.analyse, `chapitre ${ic + 1} « ${chap.titre} », question ${i + 1}`));
  });
  return { erreurs, avertissements };
}
