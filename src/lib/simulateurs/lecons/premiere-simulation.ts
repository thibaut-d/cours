import type { Langue } from '../../libelles.ts';
import { volPasAPas, volPrecis, type Vol } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

function ballon(dt: number, cd: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const calcul = volPasAPas(dt, cd);
  const precis: Vol = volPrecis(cd);
  const n = calcul.points.length;
  const pas = Math.max(1, Math.ceil(n / 60));
  const images = Math.ceil((n - 1) / pas) + 1;
  const rang = (i: number) => Math.min(n - 1, i * pas);
  const ecart = calcul.portee - precis.portee;
  return {
    images,
    dessin: (i) => ({
      x: { min: 0, max: 80, pas: 20, nom: 'x (m)' },
      y: { min: 0, max: 20, pas: 5, nom: fr ? 'hauteur (m)' : 'height (m)' },
      series: [
        { nom: fr ? 'presque sans erreur de calcul' : 'almost no calculation error', genre: 'reference', points: precis.points.filter((_, k) => k % 5 === 0 || k === precis.points.length - 1) },
        { nom: fr ? 'calcul pas à pas' : 'step-by-step calculation', genre: 'calcul', points: calcul.points.slice(0, rang(i) + 1) },
      ],
    }),
    instant: (i) => {
      const k = rang(i);
      const p = calcul.points[k]!;
      if (k === n - 1) return fr ? `Impact à ${nombre(p.x, langue)} m.` : `Lands at ${nombre(p.x, langue)} m.`;
      return fr
        ? `Pas ${k} : ${nombre(k * dt, langue, 2)} s, x = ${nombre(p.x, langue)} m, hauteur ${nombre(p.y, langue)} m.`
        : `Step ${k}: ${nombre(k * dt, langue, 2)} s, x = ${nombre(p.x, langue)} m, height ${nombre(p.y, langue)} m.`;
    },
    bilan: fr
      ? `Portée calculée : ${nombre(calcul.portee, langue)} m. Erreur de calcul : ${nombre(ecart, langue, 2)} m, en ${n - 1} pas.`
      : `Calculated range: ${nombre(calcul.portee, langue)} m. Calculation error: ${nombre(ecart, langue, 2)} m, in ${n - 1} steps.`,
  };
}

const definitions: Record<string, Definition> = {
  'pas-de-temps': {
    titre: { fr: 'Change le pas de temps', en: 'Change the time step' },
    reglages: { dt: { nom: { fr: 'Pas de temps', en: 'Time step' }, choix: choix([0.4, 0.2, 0.1, 0.05], 's'), defaut: 0.4 } },
    prediction: {
      question: {
        fr: 'Avec un pas de 0,4 s, le ballon calculé tombe 7,5 m trop loin. Et avec un pas de 0,2 s ?',
        en: 'With a 0.4 s step, the calculated ball lands 7.5 m too far. What about a 0.2 s step?',
      },
      choix: [
        { fr: 'Toujours 7,5 m trop loin', en: 'Still 7.5 m too far' },
        { fr: 'Environ 3,8 m trop loin', en: 'About 3.8 m too far' },
        { fr: 'Environ 1,9 m trop loin', en: 'About 1.9 m too far' },
      ],
      bonne: 1,
      essai: { dt: 0.2 },
      consigne: { fr: 'Vérifie : règle le pas sur 0,2 s.', en: 'Check it: set the step to 0.2 s.' },
      explication: {
        fr: 'Pas deux fois plus petit, erreur à peu près deux fois plus petite. Essaie 0,1 s : elle est encore divisée par deux.',
        en: 'Half the step, about half the error. Try 0.1 s: the error halves again.',
      },
    },
    calculer: (v, langue) => ballon(v['dt']!, 0, langue),
  },
  'frottement-air': {
    titre: { fr: 'Ajoute l’air', en: 'Add the air' },
    reglages: {
      cd: { nom: { fr: 'Coefficient de traînée', en: 'Drag coefficient' }, choix: choix([0, 0.25, 0.5], ''), defaut: 0.25 },
      dt: { nom: { fr: 'Pas de temps', en: 'Time step' }, choix: choix([0.4, 0.1, 0.01], 's'), defaut: 0.01 },
    },
    prediction: {
      question: {
        fr: 'Sans air, 62,7 m. Avec un coefficient de 0,25, l’air retire 22,6 m. Et si le coefficient double ?',
        en: 'Without air, 62.7 m. With a coefficient of 0.25, air removes 22.6 m. What if the coefficient doubles?',
      },
      choix: [
        { fr: 'L’air retire deux fois plus, soit 45 m', en: 'Air removes twice as much, or 45 m' },
        { fr: 'L’air retire moins du double', en: 'Air removes less than twice as much' },
        { fr: 'L’air retire plus du double', en: 'Air removes more than twice as much' },
      ],
      bonne: 1,
      essai: { cd: 0.5 },
      consigne: { fr: 'Vérifie : règle le coefficient sur 0,5.', en: 'Check it: set the coefficient to 0.5.' },
      explication: {
        fr: 'Le ballon va encore à 30 m environ : l’air retire 32 m, pas 45. Plus freiné, il va moins vite et vole moins longtemps : l’air ne peut pas retirer deux fois plus.',
        en: 'The ball still travels about 30 m: air removes 32 m, not 45. Slowed down more, it is slower and flies for less time: the air cannot remove twice as much.',
      },
    },
    calculer: (v, langue) => ballon(v['dt']!, v['cd']!, langue),
  },
};
export default definitions;
