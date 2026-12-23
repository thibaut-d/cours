import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pas de temps (s), et pas par semaine. */
export const H = 1800;
const SEMAINE = 604800 / H;
/** Le mur sur plan (W/K), selon l’épaisseur d’isolant posé dehors (cm, 0,04 W/(m·K), 20 m²). */
export const murIsole = (cm: number) => 1 / (1 / 80 + cm / 100 / 0.04 / 20);
/** Température dehors (°C), t en heures ; la semaine comptée va de 0 à 168. */
export const dehors = (t: number) => 4 * Math.cos((Math.PI * (t - 15)) / 12) - 3 * Math.sin((Math.PI * t) / 84);
/** Le jour va de 6 h à 22 h, bornes comptées à la fin de chaque pas. */
export const deJour = (t: number) => { const u = (((t - 1e-6) % 24) + 24) % 24; return u >= 6 && u < 22; };
export const copPompe = (Td: number) => 2.6 + 0.05 * Td;

function inverse(A: number[][]): number[][] {
  const n = A.length, M = A.map((l, i) => [...l, ...l.map((_, j) => (i === j ? 1 : 0))]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i]![k]!) > Math.abs(M[p]![k]!)) p = i;
    [M[k], M[p]] = [M[p]!, M[k]!];
    const d = M[k]![k]!;
    M[k] = M[k]!.map((v) => v / d);
    for (let i = 0; i < n; i++) if (i !== k) { const f = M[i]![k]!; M[i] = M[i]!.map((v, j) => v - f * M[k]![j]!); }
  }
  return M.map((l) => l.slice(n));
}

/** Le réseau : pour chaque pièce, air, masse (cloisons et meubles), milieu du béton. */
export function reseau(mur: number, inertie: number, air = 30) {
  const r = 1 / 160 + 1 / 320, G = Array.from({ length: 9 }, () => Array<number>(9).fill(0)), b = Array<number>(9).fill(0);
  const lien = (i: number, j: number, g: number) => { G[i]![i]! += g; G[j]![j]! += g; G[i]![j]! -= g; G[j]![i]! -= g; };
  const vers = (i: number, g: number) => { G[i]![i]! += g; b[i]! += g; };
  lien(0, 3, 20);
  lien(3, 6, 20);
  for (const a of [0, 3, 6]) { lien(a, a + 1, 200); lien(a, a + 2, 1 / r); vers(a, air); vers(a + 2, 1 / (1 / mur - r)); }
  const C = [0, 1, 2].flatMap(() => [0.1e6, 1.34e6 * inertie, 8e6 * inertie]);
  return { G, b, C };
}

/** Une semaine de mise en route, puis la semaine comptée. `ecart` : plus grand défaut du bilan d’énergie d’un pas (W). */
export function simuler(isolant: number, inertie: number, pompe: number) {
  const { G, b, C } = reseau(murIsole(isolant), inertie), airs = [0, 3, 6];
  const M = inverse(G.map((l, i) => l.map((v, j) => v + (i === j ? C[i]! / H : 0))));
  const K = inverse(airs.map((i) => airs.map((j) => M[i]![j]!)));
  let T = Array<number>(9).fill(18), chaleur = 0, payee = 0, ecart = 0, faceMin = Infinity, faceSomme = 0, jours = 0;
  const pas: { t: number; Td: number; air: number; face: number; chaleur: number; payee: number }[] = [];
  for (let n = 1; n <= 2 * SEMAINE; n++) {
    const t = (n * H) / 3600 - 168, Td = dehors(t), jour = deJour(t), voulu = jour ? [20, 17, 20] : [17, 17, 17];
    const s = T.map((v, i) => (C[i]! / H) * v + b[i]! * Td + (i % 3 === 0 ? 200 : 0));
    const libre = M.map((l) => l.reduce((a, v, j) => a + v * s[j]!, 0));
    const manque = airs.map((i, k) => voulu[k]! - libre[i]!);
    const P = K.map((l) => Math.min(3000, Math.max(0, l.reduce((a, v, j) => a + v * manque[j]!, 0))));
    const N = libre.map((v, i) => v + airs.reduce((a, j, k) => a + M[i]![j]! * P[k]!, 0));
    const total = P[0]! + P[1]! + P[2]!;
    ecart = Math.max(ecart, Math.abs(N.reduce((a, v, i) => a + (C[i]! / H) * (v - T[i]!) + b[i]! * (v - Td), 0) - total - 600));
    T = N;
    if (t <= 1e-9) continue;
    const kWh = (total * H) / 3.6e6, face = T[0]! - ((T[0]! - T[2]!) * 2) / 3;
    chaleur += kWh;
    payee += pompe ? kWh / copPompe(Td) : kWh;
    if (jour) { faceMin = Math.min(faceMin, face); faceSomme += face; jours++; }
    pas.push({ t, Td, air: T[0]!, face, chaleur, payee });
  }
  return { pas, chaleur, payee, ecart, faceMin, faceMoyenne: faceSomme / jours };
}

function calculer(isolant: number, inertie: number, pompe: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number, d = 0) => nombre(v, langue, d);
  const s = simuler(isolant, inertie, pompe), images = 84;
  const ligne = (n: number, y: (p: (typeof s.pas)[number]) => number) => s.pas.slice(0, n).map((p) => ({ x: p.t / 24, y: y(p) }));
  const travaux = fr
    ? `${isolant ? `${isolant} cm d’isolant` : 'Mur nu'}, inertie × ${f(inertie, inertie % 1 ? 1 : 0)}, ${pompe ? 'pompe à chaleur' : 'radiateurs'}.`
    : `${isolant ? `${isolant} cm of insulation` : 'Bare wall'}, inertia × ${f(inertie, inertie % 1 ? 1 : 0)}, ${pompe ? 'heat pump' : 'electric heaters'}.`;
  return {
    images,
    dessin: (i) => {
      const n = 4 * (i + 1);
      return {
        x: { min: 0, max: 7, pas: 1, nom: fr ? 'jours' : 'days' },
        y: { min: -10, max: 25, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
        series: [
          { nom: fr ? 'air du séjour' : 'living-room air', genre: 'calcul', points: ligne(n, (p) => p.air) },
          { nom: fr ? 'mur, côté pièce' : 'wall, room side', genre: 'second', points: ligne(n, (p) => p.face) },
          { nom: fr ? 'dehors' : 'outside', genre: 'reference', points: ligne(n, (p) => p.Td) },
        ],
      };
    },
    instant: (i) => {
      const p = s.pas[4 * (i + 1) - 1]!;
      return fr
        ? `Après ${f(p.t)} h : ${f(p.chaleur)} kWh de chaleur, ${f(p.payee)} kWh payés. Mur, côté pièce : ${f(p.face, 1)} °C.`
        : `After ${f(p.t)} h: ${f(p.chaleur)} kWh of heat, ${f(p.payee)} kWh paid for. Wall, room side: ${f(p.face, 1)} °C.`;
    },
    bilan: fr
      ? `${travaux} Dans ce modèle, la semaine demande ${f(s.chaleur, 1)} kWh de chaleur et ${f(s.payee, 1)} kWh payés. Le jour, le mur du séjour descend à ${f(s.faceMin, 1)} °C côté pièce (${f(s.faceMoyenne, 1)} °C en moyenne).`
      : `${travaux} In this model, the week needs ${f(s.chaleur, 1)} kWh of heat and ${f(s.payee, 1)} kWh paid for. By day, the living-room wall goes down to ${f(s.faceMin, 1)} °C on the room side (${f(s.faceMoyenne, 1)} °C on average).`,
  };
}

const definitions: Record<string, Definition> = {
  'semaine-froide': {
    titre: { fr: 'Une semaine froide dans le logement', en: 'A cold week in the home' },
    reglages: {
      isolant: { nom: { fr: 'Isolant dehors', en: 'Outside insulation' }, choix: choix([0, 7, 14], 'cm'), defaut: 0 },
      inertie: { nom: { fr: 'Inertie du béton, des cloisons et des meubles', en: 'Inertia of concrete, partitions and furniture' }, choix: [0.5, 1, 2].map((valeur) => ({ valeur, nom: { fr: `× ${nombre(valeur, 'fr', valeur % 1 ? 1 : 0)}`, en: `× ${nombre(valeur, 'en', valeur % 1 ? 1 : 0)}` } })), defaut: 1 },
      pompe: { nom: { fr: 'Chauffage', en: 'Heating' }, choix: [{ valeur: 0, nom: { fr: 'radiateurs électriques', en: 'electric heaters' } }, { valeur: 1, nom: { fr: 'pompe à chaleur', en: 'heat pump' } }], defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Les murs restent nus et les radiateurs en place. On double l’inertie : le béton, les cloisons et les meubles gardent deux fois plus de chaleur par degré. Que devient l’énergie de la semaine ?',
        en: 'The walls stay bare and the electric heaters stay in place. We double the inertia: concrete, partitions and furniture hold twice as much heat per degree. What happens to the energy of the week?',
      },
      choix: [
        { fr: 'Elle baisse d’environ 20 %', en: 'It drops by about 20%' },
        { fr: 'Elle change de moins de 2 %', en: 'It changes by less than 2%' },
        { fr: 'Elle monte d’environ 10 %', en: 'It rises by about 10%' },
      ],
      bonne: 1,
      essai: { isolant: 0, inertie: 2, pompe: 0 },
      consigne: { fr: 'Vérifie : garde 0 cm et les radiateurs, puis règle l’inertie sur × 2.', en: 'Check it: keep 0 cm and the electric heaters, then set the inertia to × 2.' },
      explication: {
        fr: 'Elle ne change presque pas : 915,5 kWh au lieu de 915,3. L’air suit presque les mêmes températures, donc le logement perd presque autant. Ce que le béton prend le jour, il le rend la nuit. Essaie maintenant 7 cm d’isolant, puis × 0,5, et regarde le mur côté pièce.',
        en: 'It hardly changes: 915.5 kWh instead of 915.3. The air follows almost the same temperatures, so the home loses almost as much. What the concrete takes by day, it gives back at night. Now try 7 cm of insulation, then × 0.5, and watch the wall on the room side.',
      },
    },
    calculer: (v, langue) => calculer(v['isolant']!, v['inertie']!, v['pompe']!, langue),
  },
};
export default definitions;
