import { objectifsDe } from './publics';
import type { Lecon } from './schema';

export const OBJECTIFS: Record<
  'college' | 'lycee' | 'superieur',
  { cartesMin: number; cartesMax: number; motsParPhraseMax?: number; phrasesMax?: number }
> = {
  college: { cartesMin: 6, cartesMax: 12, motsParPhraseMax: 20, phrasesMax: 1 },
  lycee: { cartesMin: 10, cartesMax: 20, phrasesMax: 2 },
  superieur: { cartesMin: 15, cartesMax: 30 },
};

const FORMULE_LIGNE_MAX = 28;
const mots = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export function avertissements(lecon: Lecon): string[] {
  const obj = OBJECTIFS[objectifsDe(lecon.public)];
  const messages: string[] = [];

  if (mots(lecon.titre) > 6) {
    messages.push(`Titre : ${mots(lecon.titre)} mots, 6 au plus sont conseillés.`);
  }
  for (const chap of lecon.chapitres) {
    const n = chap.cartes.length;
    // Au supérieur, le découpage suit le raisonnement technique et les prérequis.
    if (lecon.public !== 'superieur' && lecon.format !== 'vocabulaire' && (n < obj.cartesMin || n > obj.cartesMax)) {
      messages.push(`${chap.titre} : ${pluriel(n, 'carte')}, entre ${obj.cartesMin} et ${obj.cartesMax} sont conseillées.`);
    }
    if (mots(chap.titre) > 6) {
      messages.push(`${chap.titre} : titre de ${mots(chap.titre)} mots, 6 au plus sont conseillés.`);
    }
    chap.cartes.forEach((c, i) => {
      const phrases = c.phrases ?? [];
      if (obj.phrasesMax !== undefined && phrases.length > obj.phrasesMax) {
        messages.push(`${chap.titre} : carte ${i + 1}, ${pluriel(phrases.length, 'phrase')}, ${obj.phrasesMax} au plus sont conseillées.`);
      }
      if (obj.motsParPhraseMax !== undefined) {
        for (const p of phrases) {
          if (mots(p) > obj.motsParPhraseMax) {
            messages.push(`${chap.titre} : carte ${i + 1}, phrase de ${mots(p)} mots, ${obj.motsParPhraseMax} au plus sont conseillés.`);
          }
        }
      }
      // Une formule ne se coupe pas : sur un téléphone de 390 px, au-delà de 28 caractères elle défile, cachée.
      for (const bloc of (c.enSavoirPlus ?? '').split(/\n\s*\n/)) {
        if (!bloc.trimStart().startsWith('= ')) continue;
        for (const ligne of bloc.trim().replace(/^= /, '').split('\n')) {
          const n = [...ligne.trim()].length;
          if (n > FORMULE_LIGNE_MAX)
            messages.push(`${chap.titre} : carte ${i + 1}, ligne de formule de ${n} caractères, ${FORMULE_LIGNE_MAX} au plus sont conseillés.`);
        }
      }
    });
  }
  return messages;
}
