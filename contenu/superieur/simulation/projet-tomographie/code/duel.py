import numpy as np
from filtre import filtree
from juger import basse, creux, haute, lot, seuil
from mesure import compter, ombres
from scipy.stats import binomtest
from tv import iterative


def duel(N, dose, methodes):  # mêmes pièces, mêmes photons
    lots = lot(1, 200), lot(2, 200), lot(3, 200, (1, 1))
    part = np.concatenate([ombres(P, N) for P in lots])
    y = compter(part, dose, np.random.default_rng([2026, N, dose, 1]))
    c = [creux(f(y)) for f in methodes]
    return [x[200:] > seuil(x[:200]) for x in c]  # 200 saines, 200 bulles


if __name__ == "__main__":
    methodes = lambda y: filtree(y, 1), lambda y: iterative(y, 0.07)
    a, b = duel(9, 16000, methodes)
    for nom, x in (("filtrée", a), ("TV", b)):
        f, v = x[:200].sum(), x[200:].sum()
        print(f"{nom} : {v} bulles, au moins {100 * basse(v, 200):.1f} %")
        print(f"   {f} fausses alertes, au plus {100 * haute(f, 200):.1f} %")
    n = int(np.sum(a[200:] & ~b[200:])), int(np.sum(b[200:] & ~a[200:]))
    print(f"vues par la filtrée seule : {n[0]}, par la TV seule : {n[1]}")
    print("p < 0.0001 :", binomtest(n[0], sum(n)).pvalue < 1e-4)
