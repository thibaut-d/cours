import numpy as np
from filtre import filtree
from juger import basse, creux, haute, lot, seuil
from mesure import compter, ombres
from tv import iterative


def juger(N, dose, sans, avec, panne=lambda y: y, decale=0, lampe=1,
          methode=filtree):
    rng = np.random.default_rng([2026, N, dose, 2])
    s = seuil(creux(methode(compter(ombres(lot(1, 200), N), dose, rng))))
    y = [compter(lampe * ombres(P, N, decale), dose, rng)
         for P in (sans, avec)]
    c = [creux(methode(panne(v))) for v in y]
    return [int(np.sum(x > s)) for x in c]  # fausses alertes, défauts vus


def tv(y):
    return iterative(y, 0.07)


# Ceux qui passent le plan en 40 s au plus, puis la variation totale.
REGLAGES = [(filtree, 12, 12), (filtree, 12, 16), (filtree, 12, 20),
            (filtree, 12, 24), (filtree, 18, 16), (filtree, 18, 20),
            (filtree, 24, 16), (tv, 9, 16), (tv, 9, 20), (tv, 9, 24)]

if __name__ == "__main__":
    sans, avec = lot(5, 400), lot(6, 400, (1, 1))
    print("         N   d  s vues  min% faux  max%")
    for methode, N, d in REGLAGES:
        f, v = juger(N, 1000 * d, sans, avec, methode=methode)
        bas, haut = 100 * basse(v, 400), 100 * haute(f, 400)
        print(f"{methode.__name__:7}{N:3d}{d:3d}k{N + d:3d}"
              f"{v:5d}{bas:6.1f}{f:5d}{haut:6.1f}")
