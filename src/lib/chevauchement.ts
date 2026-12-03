export interface Boite {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Vrai si deux des boîtes se recouvrent, ou s'approchent à moins de `marge` pixels. */
export function seChevauchent(boites: Boite[], marge = 2): boolean {
  for (let i = 0; i < boites.length; i++)
    for (let j = i + 1; j < boites.length; j++) {
      const a = boites[i]!;
      const b = boites[j]!;
      if (a.left <= b.right + marge && b.left <= a.right + marge && a.top <= b.bottom + marge && b.top <= a.bottom + marge)
        return true;
    }
  return false;
}
