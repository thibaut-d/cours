from functools import lru_cache

import numpy as np
from mesure import METAL, angles, compter, ombres
from piece import fabriquer

C = np.arange(40) - 19.5  # centres des pixels, en mm
A, B = np.meshgrid(C, -C)
ROND = np.hypot(A, B) <= 18  # rien à chercher plus loin


@lru_cache
def recette(N, coupe):  # filtre et étalement, en un seul tableau
    k = np.arange(160)
    k = np.minimum(k, 160 - k)
    h = np.where(k % 2, -1 / (np.pi * np.maximum(k, 1))**2, 0)
    h[0] = 1 / 4
    f = k / 160 / (coupe / 2)  # 1 : dernière onde gardée
    cloche = np.where(f < 1, 0.5 + 0.5 * np.cos(np.pi * f), 0)
    h = np.fft.ifft(np.fft.fft(h).real * cloche).real
    H, R = h[abs(np.subtract.outer(np.arange(40), np.arange(40)))], []
    for phi in angles(N):
        s = A[ROND] * np.cos(phi) + B[ROND] * np.sin(phi)
        s = np.round(s + 19.5, 9)  # case où tombe chaque pixel
        g = np.floor(s).astype(int)
        R.append((1 - s + g) * H[:, g] + (s - g) * H[:, g + 1])
    return np.vstack(R) * np.pi / N


def filtree(y, coupe=0.8):  # une image de 40 × 40 par pièce
    X = np.zeros((len(y), 40, 40))
    X[:, ROND] = y.reshape(len(y), -1) @ recette(y.shape[1], coupe)
    return X


if __name__ == "__main__":
    rng = np.random.default_rng([2026, 0])
    part = ombres(fabriquer(rng, 3, (1, 1))[:1], 12)
    for dose in (16000, 1600000):
        X = filtree(compter(part, dose, rng))[0] / METAL * 100
        bulle, metal = X[22:24, 21:23].mean(), X[26:30, 12:16].mean()
        print(f"{dose:7d} : métal {metal:3.0f} %, bulle {bulle:3.0f} %")
