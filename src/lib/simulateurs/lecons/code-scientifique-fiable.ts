import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Température (°C) 10 h après l’arrêt du chauffage, d’après la formule : départ 20 °C, dehors 5 °C, constante de temps 10 h. */
export const EXACT = 5 + 15 * Math.exp(-1);
/** Capacité thermique (J/K) de la pièce, et valeur recopiée de travers dans le programme fautif. */
export const JUSTE = 1.44e6;
export const FAUTIVE = 1.5e6;

/** Température (°C) après 10 h, calculée pas à pas ; `dt` en heures, `c` en J/K. */
export function piece(dt: number, c: number): number {
  let t = 20;
  for (let i = 0; i < Math.round(10 / dt); i++) t -= (40 * (t - 5) * dt * 3600) / c;
  return t;
}
/** Écart (°C), sans signe, avec la réponse exacte. */
export const ecart = (dt: number, c: number) => Math.abs(piece(dt, c) - EXACT);

function comparer(tolerance: number, dt: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const programmes = [
    { nom: fr ? 'juste' : 'correct', c: JUSTE },
    { nom: fr ? 'fautif' : 'faulty', c: FAUTIVE },
  ].map((p) => ({ ...p, ecart: ecart(dt, p.c), passe: ecart(dt, p.c) <= tolerance }));
  const [juste, fautif] = programmes.map((p) => p.passe);
  const verdict = (passe: boolean) => (fr ? (passe ? 'passe' : 'échoue') : passe ? 'passes' : 'fails');
  const bilans = fr
    ? {
        deux: 'Les deux programmes passent : ce test laisse passer la faute.',
        bon: 'Le juste passe, le fautif échoue : ce test voit la faute.',
        inverse: 'Le juste échoue, le fautif passe : ce test se trompe deux fois.',
        aucun: 'Les deux programmes échouent : ce test refuse aussi le juste.',
      }
    : {
        deux: 'Both programs pass: this test lets the fault through.',
        bon: 'The correct one passes, the faulty one fails: this test sees the fault.',
        inverse: 'The correct one fails, the faulty one passes: this test is wrong twice.',
        aucun: 'Both programs fail: this test rejects the correct one too.',
      };
  return {
    images: 1,
    // Comme un vrai test : l’écart ne s’affiche qu’en cas d’échec.
    dessin: () => ({
      entetes: fr ? ['programme', 'capacité C', 'test', 'écart'] : ['program', 'capacity C', 'test', 'gap'],
      lignes: programmes.map((p) => [p.nom, `${nombre(p.c / 1e6, langue, 2)} MJ/K`, verdict(p.passe), p.passe ? '—' : `${nombre(p.ecart, langue, 2)} °C`]),
    }),
    instant: () =>
      fr
        ? `Tolérance de ${nombre(tolerance, langue, tolerance < 0.1 ? 2 : 1)} °C, pas de ${dt.toLocaleString(langue)} h. ${programmes.map((p) => `Programme ${p.nom} : ${verdict(p.passe)}${p.passe ? '' : `, écart de ${nombre(p.ecart, langue, 2)} °C`}.`).join(' ')}`
        : `Tolerance of ${nombre(tolerance, langue, tolerance < 0.1 ? 2 : 1)} °C, step of ${dt.toLocaleString(langue)} h. ${programmes.map((p) => `The ${p.nom} program ${verdict(p.passe)}${p.passe ? '' : `, with a gap of ${nombre(p.ecart, langue, 2)} °C`}.`).join(' ')}`,
    bilan: juste ? (fautif ? bilans.deux : bilans.bon) : fautif ? bilans.inverse : bilans.aucun,
  };
}

const definitions: Record<string, Definition> = {
  'deux-programmes': {
    titre: { fr: 'Règle la tolérance du test', en: 'Set the tolerance of the test' },
    reglages: {
      tolerance: { nom: { fr: 'Tolérance', en: 'Tolerance' }, choix: choix([0.5, 0.1, 0.02], '°C'), defaut: 0.5 },
      dt: { nom: { fr: 'Pas Δt', en: 'Step Δt' }, choix: choix([1, 0.1, 0.01], 'h'), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Le pas est de 1 h. Avec une tolérance de 0,5 °C, les deux programmes passent. Tu la resserres à 0,1 °C. Lequel échoue ?',
        en: 'The step is 1 h. With a tolerance of 0.5 °C, both programs pass. You tighten it to 0.1 °C. Which one fails?',
      },
      choix: [
        { fr: 'Le fautif seulement', en: 'Only the faulty one' },
        { fr: 'Le juste seulement', en: 'Only the correct one' },
        { fr: 'Les deux', en: 'Both' },
      ],
      bonne: 1,
      essai: { tolerance: 0.1, dt: 1 },
      consigne: { fr: 'Vérifie : garde le pas de 1 h et choisis 0,1 °C.', en: 'Check it: keep the 1 h step and choose 0.1 °C.' },
      explication: {
        fr: 'Un pas de 1 h refroidit trop la pièce : le programme juste s’écarte de 0,29 °C. La capacité trop grande la refroidit trop peu. Chez le fautif, les deux erreurs se compensent presque. Garde 0,1 °C et choisis le pas de 0,1 h : le test voit enfin la faute.',
        en: 'A 1 h step cools the room too much: the correct program is off by 0.29 °C. The capacity that is too large cools it too little. In the faulty program, the two errors almost cancel out. Keep 0.1 °C and choose the 0.1 h step: the test sees the fault at last.',
      },
    },
    calculer: (v, langue) => comparer(v['tolerance']!, v['dt']!, langue),
  },
};
export default definitions;
