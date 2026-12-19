// Table discrète en cm. La caméra observe le centre du palet à chaque arrêt.
// On écarte les cases du bloc et sa marge. Aucun calcul de forces de contact.
export type Point = { x: number; y: number };
export const depart: Point = { x: 0, y: 0 };
export const cible = 16;
export const voies = [0, 4, -4] as const;
export type Voie = (typeof voies)[number];
export const distance = (p: Point) => Math.hypot(cible - p.x, p.y);
export const interdit = (p: Point) => p.x >= 5 && p.x <= 11 && Math.abs(p.y) <= 3;

function pousser(p: Point, lateral: number, derive: number) {
  return { x: p.x + 2, y: p.y + lateral + derive };
}

export function prevoir(origine: Point, voie: Voie, horizon: number) {
  const trajet = [origine];
  const commandes: number[] = [];
  let p = origine;
  for (let i = 0; i < horizon && p.x < cible; i++) {
    // Une fois le bloc dépassé, toutes les voies reviennent vers le centre.
    const cap = p.x >= 12 ? 0 : voie;
    const lateral = Math.max(-2, Math.min(2, cap - p.y));
    commandes.push(lateral);
    p = pousser(p, lateral, 0);
    trajet.push(p);
    if (interdit(p)) break;
  }
  const bloque = interdit(p);
  return { voie, trajet, commandes, bloque, cout: distance(p) + (bloque ? 20 : 0) };
}

export type Plan = ReturnType<typeof prevoir>;

export function comparer(origine: Point, horizon: number) {
  const plans = voies.map((v) => prevoir(origine, v, horizon));
  // En cas d’égalité on conserve l’ordre annoncé, direct puis haut puis bas.
  const meilleur = plans.reduce((a, b) => (a.cout <= b.cout ? a : b));
  return { plans, meilleur };
}

export function executer(plan: Plan, derive: number, pas: number) {
  let position = plan.trajet[0]!;
  const trace = [position];
  let refus = false;
  for (const commande of plan.commandes.slice(0, pas)) {
    const suivante = pousser(position, commande, derive);
    if (interdit(suivante)) {
      refus = true;
      break;
    }
    position = suivante;
    trace.push(position);
  }
  const rang = trace.length - 1 + Number(refus);
  const attendue = plan.trajet[rang]!;
  const ecart = Math.hypot(attendue.x - position.x, attendue.y - position.y);
  return { trace, position, attendue, rang, refus, ecart };
}
