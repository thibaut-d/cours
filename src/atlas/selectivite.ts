import { bleu, violet, rouille, gris, nuit, lib, ligne, rond, serie, fmt } from './direct/dessin';

// Discrétisation exacte d’un mode scalaire dh/dt = u − h pour une entrée constante sur le pas.
export function comparerEtats(position: number, bruit: number) {
  const entrees = [1, bruit, -bruit, bruit, -bruit, 0];
  entrees[position - 1] = -1;
  let fixe = 0,
    selectif = 0;
  return entrees.map((u) => {
    const pas = 0.05 + 0.95 * Math.abs(u);
    const a = Math.exp(-pas);
    fixe = Math.exp(-1) * fixe + (1 - Math.exp(-1)) * u;
    selectif = a * selectif + (1 - a) * u;
    return { u, fixe, selectif, pas };
  });
}

export function lireEtats(n: number, position: number, bruit: number, t: (fr: string, en: string) => string) {
  const etats = comparerEtats(position, bruit);
  const { u, fixe, selectif, pas } = etats[n - 1]!;
  const nombre = (v: number) => fmt(v).replace('.', t(',', '.'));
  const x = (i: number) => 104 + 118 * i;
  const y = (v: number) => 226 - v * 137;
  const svg =
    lib(194, 36, t('Pas fixe', 'Fixed step'), bleu) +
    lib(582, 36, t('Pas variable', 'Variable step'), violet) +
    ligne(45, y(0), 755, y(0), gris, 3) +
    serie(6, (i) => {
      const e = etats[i]!,
        p = etats[i - 1];
      return (
        lib(x(i), 79, nombre(e.u), i === n - 1 ? rouille : nuit, 30) +
        (i < n
          ? (p
              ? ligne(x(i - 1), y(p.fixe), x(i), y(e.fixe), bleu) +
                ligne(x(i - 1), y(p.selectif), x(i), y(e.selectif), violet)
              : '') +
            rond(x(i), y(e.fixe), 12, bleu) +
            rond(x(i), y(e.selectif), 7, violet)
          : '') +
        lib(x(i), 365, i + 1, i === n - 1 ? rouille : nuit)
      );
    });
  const bilan =
    t('Lecture ', 'Reading ') +
    n +
    t(' · entrée ', ' · input ') +
    nombre(u) +
    t('. État à pas fixe ', '. Fixed-step state ') +
    nombre(fixe) +
    t('. État sélectif ', '. Selective state ') +
    nombre(selectif) +
    t(' pour un pas de ', ' at step size ') +
    nombre(pas) +
    '.';
  return { svg, bilan };
}
