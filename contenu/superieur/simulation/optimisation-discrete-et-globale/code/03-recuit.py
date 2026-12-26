import math
import numpy as np

P = np.random.default_rng(2026).integers(0, 101, (20, 2))      # les 20 villes
D = np.rint(np.hypot(*(P[:, None] - P[None]).T)).astype(int).tolist()
n, essais = 20, 5000

ecarts = []
for graine in range(2026, 2046):
    g = np.random.default_rng(graine)
    t = g.permutation(n).tolist()
    L = meilleur = sum(D[t[k - 1]][t[k]] for k in range(n))
    for e in range(1, essais):
        T = 10 * (1 / 10) ** (e / essais)                      # de 10 km à 1 km
        i, j = sorted(g.choice(n, 2, replace=False).tolist())
        a, b, c, d = t[i], t[i + 1], t[j], t[(j + 1) % n]
        delta = D[a][c] + D[b][d] - D[a][b] - D[c][d]          # km en plus
        if delta <= 0 or g.random() < math.exp(-delta / T):
            t[i + 1:j + 1] = t[i + 1:j + 1][::-1]              # retourner
            L += delta
            meilleur = min(meilleur, L)
    ecarts.append(meilleur - 363)                             # meilleure : 363 km
print("km de trop :", *ecarts)
print("tournée la plus courte :", ecarts.count(0), "fois sur", len(ecarts))
