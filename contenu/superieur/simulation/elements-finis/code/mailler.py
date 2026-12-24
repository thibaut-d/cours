import numpy as np
from scipy.spatial import Delaunay
from elements import assembler, resoudre

R = 0.05                               # rayon de la gaine (m)
def dedans(x, y, m=0):                 # à plus de m du bord
    bas, haut = np.minimum(x, y), np.maximum(x, y)
    loin = np.hypot(x - 0.2, y + 0.1) > R + m
    return (bas > m - 0.2) & (bas < -m) & (haut < 0.4 - m) & loin

def mailler(h):                        # P : nœuds, T : triangles
    n, c = round(0.2 / h), round(2 * np.pi * R / h)
    i, j = np.meshgrid(np.arange(-n, 2 * n + 1), np.arange(-n, 2 * n + 1))
    bas, haut = np.minimum(i, j), np.maximum(i, j)
    bord = (bas == -n) | (bas == 0) | (haut == 2 * n) & (bas < 0)
    faces = h * np.c_[i[bord], j[bord]]
    a = 2 * np.pi * np.arange(c) / c
    gaine = np.c_[0.2 + R * np.cos(a), R * np.sin(a) - 0.1]
    alea = np.random.default_rng(2026).uniform(-0.05, 0.05, (2, *i.shape))
    x, y = h * (np.stack([i + j % 2 / 2, j * 0.87]) + alea).reshape(2, -1)
    ok = dedans(x, y, 0.6 * h)
    P = np.r_[faces, gaine, np.c_[x, y][ok]]
    T = Delaunay(P).simplices
    return P, T[dedans(*P[T].mean(axis=1).T)]

if __name__ == "__main__":
    for h in 0.04, 0.02, 0.01:
        P, T = mailler(h)
        bas, K = P.min(axis=1), assembler(P, T)
        chaud = np.flatnonzero(bas > -1e-9)
        froid = np.flatnonzero(bas < 1e-9 - 0.2)
        valeurs = np.r_[20 + 0 * chaud, 5 + 0 * froid]
        U = resoudre(K, np.zeros(len(P)), np.r_[chaud, froid], valeurs)
        flux = (K @ U)[chaud].sum()
        print(f"{100 * h:.0f} cm {len(T):5d} triangles {flux:7.2f} W/m")
