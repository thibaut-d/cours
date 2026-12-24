import numpy as np
from filtre import filtree
from mesure import METAL, compter, ombres
from piece import fabriquer, marge
from scipy.stats import beta

G = np.arange(-19, 20)
ZONE = marge(*np.meshgrid(G, -G)) >= 3  # à 3 mm des bords ou plus


def creux(X):  # le plus grand, sur 2 × 2 pixels, en % du métal
    m = X[:, 1:, 1:] + X[:, 1:, :-1] + X[:, :-1, 1:] + X[:, :-1, :-1]
    return 100 * (1 - m[:, ZONE].min(1) / 4 / METAL)


def seuil(temoins):  # 1 % des témoins sains le dépassent
    return np.sort(temoins)[-1 - len(temoins) // 100]


def basse(k, n):  # le vrai taux est plus haut, sûr à 95 %
    return beta.ppf(0.05, k, n - k + 1)


def haute(k, n):  # le vrai taux est plus bas, sûr à 95 %
    return beta.ppf(0.95, k + 1, n - k) if k < n else 1.0


def lot(graine, n, defaut=None, **k):
    return fabriquer(np.random.default_rng([2026, graine]), n, defaut, **k)


if __name__ == "__main__":
    rng = np.random.default_rng([2026, 12, 16])
    lots = lot(1, 200), lot(3, 200, (1, 1)), lot(2, 200)
    temoins, bulles, saines = [
        creux(filtree(compter(ombres(P, 12), 16000, rng))) for P in lots]
    s = seuil(temoins)
    f, v = np.sum(saines > s), np.sum(bulles > s)
    print(f"seuil {s:.1f} % du métal")
    print(f"bulles vues {v} / 200, au moins {100 * basse(v, 200):.1f} %")
    print(f"fausses alertes {f} / 200, au plus {100 * haute(f, 200):.1f} %")
    print(f"29 vues sur 29 : au moins {100 * basse(29, 29):.1f} %")
