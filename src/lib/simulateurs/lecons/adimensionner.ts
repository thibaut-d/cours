import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

export const EAU = 0.000001, AIR = 0.000015; // viscosité cinématique ν, m²/s
export const GRAND = { L: 0.01, v: 0.01, nu: EAU }; // montage de référence : 10 mm, 0,01 m/s, eau

/**
 * Vitesse du fluide, en part de celle de la plaque, à la hauteur `h` (de 0 à 1, en épaisseurs), quand la plaque du haut a
 * avancé de `x` épaisseurs. Couches parallèles, plaque du bas fixe : ∂u/∂t = ν · ∂²u/∂z², partie du repos.
 */
export function profil(h: number, x: number, L: number, v: number, nu: number): number {
  if (h <= 0) return 0;
  if (h >= 1) return 1;
  if (x <= 0) return 0;
  const s = (nu * x) / (v * L); // ν·t/L², avec t = x·L/v
  const n = Math.ceil(Math.sqrt(36 / (Math.PI ** 2 * s))) + 1;
  let u = h;
  for (let k = 1; k <= n; k++) u += ((k % 2 ? -2 : 2) / (k * Math.PI)) * Math.sin(k * Math.PI * h) * Math.exp(-((k * Math.PI) ** 2) * s);
  return Math.max(0, Math.min(1, u));
}
const HAUTEURS = Array.from({ length: 101 }, (_, k) => k / 100);
/** Plus grand écart avec le grand montage, en points de pourcentage, quand la plaque a avancé d’une épaisseur. */
export const ecart = (L: number, v: number, nu: number) =>
  100 * Math.max(...HAUTEURS.map((h) => Math.abs(profil(h, 1, L, v, nu) - profil(h, 1, GRAND.L, GRAND.v, GRAND.nu))));

const N = 40;
function plaques(L: number, v: number, nu: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n1 = (x: number, c = 1) => nombre(x, langue, c);
  const duree = (s: number) => (s >= 1 ? `${n1(s, 2)} s` : `${n1(1000 * s, 2)} ms`);
  const courbe = (x: number, m: { L: number; v: number; nu: number }) => HAUTEURS.map((h) => ({ x: 100 * profil(h, x, m.L, m.v, m.nu), y: 100 * h }));
  const e = ecart(L, v, nu);
  return {
    images: N + 1,
    dessin: (i) => ({
      x: { min: 0, max: 100, pas: 20, nom: fr ? 'vitesse du fluide (% de la plaque)' : 'fluid speed (% of the plate)' },
      y: { min: 0, max: 100, pas: 25, nom: fr ? 'hauteur (% de l’épaisseur)' : 'height (% of the thickness)' },
      series: [
        { nom: fr ? 'ton montage' : 'your setup', genre: 'calcul', points: courbe(i / N, { L, v, nu }) },
        { nom: fr ? 'grand montage : 10 mm, eau, 0,01 m/s' : 'large setup: 10 mm, water, 0.01 m/s', genre: 'reference', points: courbe(i / N, GRAND) },
      ],
    }),
    instant: (i) => {
      const x = i / N;
      const [a, b] = [100 * profil(0.75, x, L, v, nu), 100 * profil(0.75, x, GRAND.L, GRAND.v, GRAND.nu)];
      const mm = n1(1000 * L * x, 3);
      return fr
        ? `La plaque a avancé de ${n1(x, 3)} épaisseur, soit ${mm} mm en ${duree((x * L) / v)}. Aux trois quarts de la hauteur, la vitesse du fluide est à ${n1(a)} % de celle de la plaque ; dans le grand montage, à ${n1(b)} %.`
        : `The plate has moved ${n1(x, 3)} × the thickness, or ${mm} mm in ${duree((x * L) / v)}. Three quarters of the way up, the fluid moves at ${n1(a)}% of the plate’s speed; in the large setup, at ${n1(b)}%.`;
    },
    bilan: e < 0.05
      ? fr ? 'Après une épaisseur, dans le modèle, les deux courbes se superposent.' : 'After one thickness, in the model, the two curves coincide.'
      : fr ? `Après une épaisseur, dans le modèle, les deux courbes s’écartent de ${n1(e, 0)} points au plus.` : `After one thickness, in the model, the two curves differ by up to ${n1(e, 0)} points.`,
  };
}

const vitesse = (valeur: number, chiffres: number) => ({ valeur, nom: { fr: `${nombre(valeur, 'fr', chiffres)} m/s`, en: `${nombre(valeur, 'en', chiffres)} m/s` } });
const definitions: Record<string, Definition> = {
  'courbes-superposees': {
    titre: { fr: 'Fais coïncider la maquette et le grand montage', en: 'Make the scale model match the large setup' },
    reglages: {
      L: { nom: { fr: 'Épaisseur de fluide', en: 'Fluid thickness' }, choix: [{ valeur: 0.01, nom: { fr: '10 mm', en: '10 mm' } }, { valeur: 0.001, nom: { fr: '1 mm', en: '1 mm' } }], defaut: 0.01 },
      v: { nom: { fr: 'Vitesse de la plaque', en: 'Plate speed' }, choix: [vitesse(0.001, 3), vitesse(0.01, 2), vitesse(0.1, 1), vitesse(0.15, 2)], defaut: 0.01 },
      nu: {
        nom: { fr: 'Fluide (viscosité ν)', en: 'Fluid (viscosity ν)' },
        choix: [
          { valeur: EAU, nom: { fr: 'eau, 1 millionième de m²/s', en: 'water, 1 millionth of a m²/s' } },
          { valeur: AIR, nom: { fr: 'air, 15 millionièmes de m²/s', en: 'air, 15 millionths of a m²/s' } },
        ],
        defaut: EAU,
      },
    },
    prediction: {
      question: {
        fr: 'Le grand montage a 10 mm d’eau, et sa plaque va à 0,01 m/s. La maquette n’a que 1 mm d’eau. On compare les deux quand la plaque a avancé d’une épaisseur. Pour que les courbes se superposent, à quelle vitesse tirer la plaque de la maquette ?',
        en: 'The large setup has 10 mm of water, and its plate moves at 0.01 m/s. The scale model has only 1 mm of water. We compare the two when the plate has moved one thickness. For the curves to coincide, how fast should the plate of the model be pulled?',
      },
      choix: [
        { fr: 'dix fois moins vite, 0,001 m/s', en: 'ten times slower, 0.001 m/s' },
        { fr: 'à la même vitesse, 0,01 m/s', en: 'at the same speed, 0.01 m/s' },
        { fr: 'dix fois plus vite, 0,1 m/s', en: 'ten times faster, 0.1 m/s' },
      ],
      bonne: 2,
      essai: { L: 0.001, v: 0.1, nu: EAU },
      consigne: { fr: 'Vérifie : 1 mm d’eau, plaque à 0,1 m/s. Essaie aussi les deux autres vitesses.', en: 'Check it: 1 mm of water, plate at 0.1 m/s. Try the other two speeds as well.' },
      explication: {
        fr: 'Il faut aller dix fois plus vite. À la même vitesse, 0,01 m/s, les courbes s’écartent. La viscosité traverse une couche dix fois plus mince en cent fois moins de temps. La plaque doit donc avancer d’une épaisseur en cent fois moins de temps aussi : dix fois moins de chemin, à une vitesse dix fois plus grande.',
        en: 'It has to go ten times faster. At the same speed, 0.01 m/s, the curves differ. Viscosity crosses a layer ten times thinner in a hundred times less time. So the plate must also move one thickness in a hundred times less time: ten times less distance, at ten times the speed.',
      },
    },
    calculer: (r, langue) => plaques(r['L']!, r['v']!, r['nu']!, langue),
  },
};
export default definitions;
