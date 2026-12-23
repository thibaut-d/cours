import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/laplace-et-z.json';
import definitions, { coup, frequence, METHODES, passage, pole, reponse, suiteCalculee, taille, type Methode } from './laplace-et-z';

const place = definitions['place-des-poles']!;
const euler = definitions['poles-et-euler']!;
const sansEspaces = (t: string) => t.replace(/\s/g, ' ');

describe('la masse et ses pôles, comparés à Python', () => {
  it.each(python.coups)('coup de 1 N·s, c = $c, t = $t', ({ c, t, y }) => expect(coup(c, t)).toBeCloseTo(y, 2));
  it.each(python.passages)('$methode, c = $c, T = $T', ({ c, T, methode, module, n, y }) => {
    const m = methode as Methode;
    expect(taille(passage(pole(c), T, m))).toBeCloseTo(module, 4);
    expect(suiteCalculee(c, T, m, n)[n]).toBeCloseTo(y, 2);
  });
  it.each(python.poles)('pôles $a ± $b i, ordre $ordre', ({ a, b, ordre, y }) =>
    [0.7, 3.1, 9.5].forEach((t, i) => expect(reponse(a, b, ordre, t)).toBeCloseTo(y[i]!, 2)));
  it.each(python.bode)('réponse à $w rad/s', ({ w, gain, phase, dB }) => {
    expect(20 * Math.log10(frequence(2, w).gain)).toBeCloseTo(dB, 0);
    expect(frequence(2, w).gain).toBeCloseTo(gain, 3);
    expect(frequence(2, w).phase).toBeCloseTo(phase, 0);
  });
});

describe('les nombres affichés par la leçon, comparés à Python', () => {
  const dossier = new URL('../../../../contenu/superieur/simulation/laplace-et-z/', import.meta.url);
  const lire = (f: string) => fs.readFileSync(new URL(f, dossier), 'utf8').replace(/\s+/g, ' ');
  const [fr, en] = [lire('lecon.yaml'), lire('lecon.en.yaml')];
  /** Le nombre, arrondi comme dans la leçon, se lit dans les deux langues, à l’endroit donné. */
  const affiche = (v: number, d: number, francais: string, anglais: string) => {
    const [e, f = ''] = v.toFixed(d).replace('-', '−').split('.'), milliers = (q: string) => e!.replace(/\B(?=(\d{3})+$)/g, q);
    expect(fr).toContain(francais.replace('#', milliers(' ') + (f && `,${f}`)));
    expect(en).toContain(anglais.replace('#', milliers(',') + (f && `.${f}`)));
  };
  const [bref, long] = python.brefs, lame = (v: number) => python.lame.find((q) => q.v === -v)!, [doux, fort] = [lame(1), lame(40)];
  const module = (c: number, T: number, methode: string) => python.passages.find((q) => q.c === c && q.T === T && q.methode === methode)!.module;

  it('coups', () => {
    affiche(python.sommet.y, 1, 'monte à # cm en 0,15 s', 'rises to # cm in 0.15 s');
    expect(python.sommet.t).toBeCloseTo(0.15, 2);
    affiche(bref!.sommet, 1, 'En 0,01 s, la masse monte à # cm', 'In 0.01 s, the mass rises to # cm');
    affiche(long!.sommet, 1, 'elle ne monte qu’à # cm', 'it only rises to # cm');
    affiche(bref!.ecart, 1, '0,01 s: # %', '0.01 s: #%');
    affiche(long!.ecart, 0, '0,3 s: # %', '0.3 s: #%');
  });
  it('lame et ressort qui mollit', () => {
    affiche(-doux!.y, 5, 'déplacé la lame de # cm', 'moved the blade by # cm');
    affiche(-doux!.y * 40, 1, 'la déplacerait de # cm', 'would move it by # cm');
    affiche(-fort!.y, 1, 'Il la déplace de # cm', 'It moves it by # cm');
    expect([doux!.fin, fort!.fin]).toEqual([5, -5]);
    affiche(python.mou[0]!.sommet, 1, 'fait monter la masse à # cm au début', 'raises the mass to # cm at the start');
    affiche(python.mou[1]!.sommet, 1, 'à # cm dix secondes plus tard', 'to # cm ten seconds later');
  });
  it('vérifier avec d’autres coups', () => {
    affiche(python.lame_double.mm, 2, 'n’est que de # mm, sous', 'is only # mm, below');
    expect(lame(60).bas).toBeLessThan(0);
    affiche(lame(60).fin, 0, 'puis revient à +# cm', 'then comes back to +# cm');
  });
  it('sortie prévue par petits coups', () => {
    const [tot, tard] = python.poussee;
    affiche(tard!.somme, 2, 'il trouve # cm', 'it finds # cm');
    affiche(tard!.exact, 2, 'trouve aussi # cm', 'also finds # cm');
    affiche(tot!.somme, 3, 'on trouve # et 0,862', 'they give # and 0.862');
    affiche(tot!.exact, 3, 'on trouve 0,863 et #', 'they give 0.863 and #');
  });
  it('borne de la sortie', () => {
    affiche(python.aire.borne, 4, 'soit # m/N', 'that is # m/N');
    affiche(100 * python.aire.borne, 1, 'de plus de # cm', 'by more than # cm');
    expect(python.aire.vraie).toBeLessThan(python.aire.borne);
  });
  it('discret et condensateur', () => {
    affiche(python.discret.z2, 3, 'somme sans fin vaut #', 'endless sum is #');
    affiche(python.discret.angle, 1, 'angles ±#°', 'angles ±#°');
    affiche(python.discret.tour, 2, 'soit # s pour b = 6', 'that is # s for b = 6');
    affiche(python.discret.limite, 2, 'plus petit que # s', 'less than # s');
    affiche(python.condensateur.pole, 3, 'e^(−0,1) = #', 'e^(−0.1) = #');
    affiche(python.condensateur.coude, 0, 'Le vrai gain y vaut # dB', 'The true gain there is # dB');
    affiche(python.condensateur.decade, 0, 'il vaut environ # dB', 'it is about # dB');
  });
  it('Laplace', () => {
    affiche(python.laplace.e3, 1, 'vaut 1/5 = #.', 'is 1/5 = #.');
    affiche(python.laplace.h1, 5, '1/103 = #', '1/103 = #');
    affiche(python.laplace.h0, 0, 'déplacer la masse de # cm', 'moving the mass by # cm');
    affiche(python.lacher.y, 2, 'la masse est à # cm', 'the mass is at # cm');
    affiche(python.lacher.T, 2, 'à # s, la masse est', 'at # s, the mass is');
  });
  it('bord et pôle caché', () => {
    affiche(python.bord.coup, 0, 'la masse oscille à # cm', 'the mass oscillates at # cm');
    affiche(python.bord.pousse, 0, 'près de # cm après 3 s', 'nearly # cm after 3 s');
    affiche(Math.round(python.cache[0]!.w / 1000) * 1000, 0, 'environ # fois plus grand', 'about # times larger');
    expect(python.cache[0]!.y).toBe(0);
    affiche(python.cache[1]!.y, 0, 'la sortie vaut # au bout de 10 s', 'the output is # at the end of 10 s');
  });
  it('pôles des méthodes, et mêmes modules par cont2discrete', () => {
    affiche(module(2, 0.05, 'exacte'), 3, 'le module exact est #', 'the exact modulus is #');
    affiche(module(2, 0.05, 'explicite'), 3, 'L’explicite donne #', 'Explicit Euler gives #');
    affiche(module(2, 0.05, 'implicite'), 3, 'L’implicite donne #', 'Implicit Euler gives #');
    affiche(module(-2, 0.05, 'exacte'), 3, 'explose : module #', 'blows up: modulus #');
    affiche(module(-2, 0.05, 'implicite'), 3, 'Euler implicite donne #', 'Implicit Euler gives #');
    affiche(module(-2, 0.01, 'implicite'), 3, 'l’implicite donne #', 'the implicit method gives #');
    const { zoh, impulse, euler: e, backward_diff: r } = python.c2d;
    for (const v of [zoh, impulse]) expect(v).toBeCloseTo(module(2, 0.05, 'exacte'), 3);
    expect(e).toBeCloseTo(module(2, 0.05, 'explicite'), 3);
    expect(r).toBeCloseTo(module(2, 0.05, 'implicite'), 3);
    expect(taille(passage(pole(2), 0.0199, 'explicite'))).toBeLessThan(1);
    expect(taille(passage(pole(2), 0.0201, 'explicite'))).toBeGreaterThan(1);
  });
  it('fréquences et bruit', () => {
    const g = (w: number) => python.bode.find((q) => q.w === w)!, b = (w: number) => python.bruit.find((q) => q.w === w)!.erreur;
    affiche(g(10).gain, 0, 'elle oscille à # cm', 'it oscillates at # cm');
    affiche(g(20).gain, 2, 'À 20 rad/s, à # cm', 'At 20 rad/s, at only # cm');
    affiche(python.pic.dB, 0, 'une bosse à # dB', 'a bump at # dB');
    affiche(g(10).dB, 0, 'un gain de 5 cm/N : # dB', 'a gain of 5 cm/N: # dB');
    affiche(g(1000).dB, 0, 'le gain vaut # dB', 'the gain is # dB');
    affiche(g(10).phase, 0, 'la phase vaut #°', 'the phase is #°');
    expect(python.pic.w).toBe(9.9);
    affiche(python.energie, 0, 'est divisée par #, et non', 'is divided by #, not');
    affiche(python.largeur_hz, 2, 'soit # Hz. « Fourier', 'that is # Hz. “Fourier');
    affiche(python.largeur, 2, 'large de # rad/s', 'the curve is # rad/s wide');
    affiche(python.pente_sol, 0, 'n’est que de # dB', 'is only # dB');
    affiche(b(20), 0, 'est de # % à 20 rad/s', 'is #% at 20 rad/s');
    affiche(b(30), 0, 'de # % à 30 rad/s', '#% at 30 rad/s');
    expect(b(100)).toBeGreaterThan(100);
  });
});

describe('ce que disent les simulateurs', () => {
  it('pôle double sur l’axe : les nombres de l’explication sont affichés', () => {
    const { bilan } = place.calculer({ a: 0, b: 6, ordre: 2 }, 'fr');
    expect(sansEspaces(bilan)).toContain('0,8 de 0 à 2 s, 5,0 de 8 à 10 s');
    expect(place.calculer({ a: 0, b: 6, ordre: 2 }, 'en').bilan).toContain('0.8 from 0 to 2 s, 5.0 from 8 to 10 s');
  });
  it('le verdict suit la partie réelle et l’ordre, à tous les réglages', () => {
    for (const a of [-1, -0.3, 0, 0.3]) for (const b of [0, 3, 6]) for (const ordre of [1, 2]) {
      const { bilan } = place.calculer({ a, b, ordre }, 'fr');
      expect(bilan.includes('finit par s’éteindre')).toBe(a < 0);
      expect(bilan.includes('grandit sans fin')).toBe(a > 0 || (a === 0 && ordre === 2));
    }
  });
  it('Euler implicite calme sur un système qui explose', () => {
    const bilan = sansEspaces(euler.calculer({ c: -2, methode: 2, T: 0.05 }, 'fr').bilan);
    expect(bilan).toContain('0,933. Le calcul s’éteint. Module exact : 1,051. Le vrai mouvement grandit');
    expect(euler.calculer({ c: -2, methode: 2, T: 0.01 }, 'fr').bilan).toContain('1,005. Le calcul grandit');
  });
  it('le verdict suit les modules, à tous les réglages', () => {
    for (const c of [-2, 0, 2]) for (const T of [0.01, 0.03, 0.05, 0.1]) METHODES.forEach((m, methode) => {
      const v = taille(passage(pole(c), T, m)), { bilan } = euler.calculer({ c, methode, T }, 'fr');
      expect(bilan.includes('Le calcul grandit')).toBe(v > 1 + 1e-9);
      expect(bilan.includes('Le calcul s’éteint')).toBe(v < 1 - 1e-9);
      expect(bilan.includes('Le vrai mouvement grandit')).toBe(c < 0);
    });
  });
  it('le bilan dit si la courbe calculée sort du cadre, à tous les réglages', () => {
    let dehors = 0;
    for (const c of [-2, 0, 2]) for (const T of [0.01, 0.03, 0.05, 0.1]) for (const methode of [0, 1, 2]) {
      const r = euler.calculer({ c, methode, T }, 'fr'), vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const [vrai, calcul] = vue.series, sort = calcul!.points.some((p) => Math.abs(p.y) > vue.y.max);
      expect(vrai!.points.every((p) => Math.abs(p.y) <= vue.y.max)).toBe(true);
      expect(r.bilan.includes('La courbe calculée sort du cadre')).toBe(sort);
      expect(euler.calculer({ c, methode, T }, 'en').bilan.includes('The calculated curve leaves the frame')).toBe(sort);
      dehors += Number(sort);
    }
    expect(dehors).toBe(10);
  });
  it('dernier instant proche de zéro, mais calcul immense', () => {
    const r = euler.calculer({ c: 0, methode: 1, T: 0.1 }, 'fr');
    expect(r.instant(r.images - 1)).toContain('calcul 0,0 cm');
    expect(sansEspaces(r.bilan)).toContain('Plus grand écart calculé : 5 120,0 cm. La courbe calculée sort du cadre');
  });
  it('« place-des-poles » dit aussi quand la courbe sort du cadre', () => {
    for (const a of [-1, -0.3, 0, 0.3]) for (const b of [0, 3, 6]) for (const ordre of [1, 2]) {
      const r = place.calculer({ a, b, ordre }, 'fr'), vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(r.bilan.includes('La courbe sort du cadre')).toBe(vue.series[0]!.points.some((p) => Math.abs(p.y) > vue.y.max));
    }
  });
  it('toutes les images se dessinent, avec des nombres finis', () => {
    for (const [d, v] of [[place, { a: 0.3, b: 6, ordre: 2 }], [euler, { c: -2, methode: 1, T: 0.1 }]] as const) {
      const r = d.calculer(v, 'fr'), vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) expect(Number.isFinite(p.x + p.y)).toBe(true);
    }
  });
});
