import numpy as np
from filtre import filtree
from juger import basse, creux, lot, seuil
from mesure import compter, ombres

NOMBRES = (6, 9, 12, 18, 24, 48)  # angles
DOSES = (8, 12, 16, 20, 24)  # milliers de photons par case, en tout


def plan(coupe=0.8):  # bulles vues, sur 200
    vues = {}
    for N in NOMBRES:
        sans, avec = ombres(lot(1, 200), N), ombres(lot(3, 200, (1, 1)), N)
        for dose in DOSES:
            rng = np.random.default_rng([2026, N, dose])
            c = [creux(filtree(compter(part, 1000 * dose, rng), coupe))
                 for part in (sans, avec)]
            vues[N, dose] = int(np.sum(c[1] > seuil(c[0])))
    return vues


if __name__ == "__main__":
    vues = plan()
    bons = {c: v for c, v in vues.items() if basse(v, 200) >= 0.9}
    print("angles", *(f"{dose:4d}k " for dose in DOSES))
    for N in NOMBRES:
        ligne = [f"{vues[N, d]:5d}{'*' if (N, d) in bons else ' '}"
                 for d in DOSES]
        print(f"{N:6d}", *ligne)
    for t, N, d in sorted((N + d, N, d) for N, d in bons)[:4]:
        print(f"{t} s : {N} angles, {d}k photons, {bons[N, d]} sur 200")
