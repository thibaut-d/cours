import numpy as np
from scipy.special import ndtri
from scipy.stats import qmc

def facture(G, Td, Q, Tc, C):  # heure par heure, deux jours, un seul compté
    C, T, E = C * 1e6 / 3600, Tc, 0
    for t in range(48):
        dehors = Td + 4 * np.cos(np.pi * (t - 15) / 12)
        libre = T + (4 * Q * (10 <= t % 24 < 16) - G * (T - dehors)) / C
        E = E + (t >= 24) * C * np.maximum(0, Tc - libre)
        T = np.maximum(Tc, libre)
    return 0.006 * E

def lois(u):
    z = ndtri(np.clip(u, 1e-12, 1 - 1e-12)).T
    return 40 + 4 * z[0], 14 + 1.5 * z[1], 150 + 200 * u[:, 2], 20 + 0.5 * z[3], 1.44 + 0.144 * z[4]

k = []
for j in range(8):
    u = qmc.Sobol(10, rng=np.random.default_rng([2026, j])).random(1024)
    y1, y2 = facture(*lois(u[:, :5])), facture(*lois(u[:, 5:]))
    melanges = [facture(*lois(np.where(np.arange(5) == i, u[:, 5:], u[:, :5]))) for i in range(5)]
    V = np.concatenate([y1, y2]).var()
    k.append([[np.mean(y2 * (y - y1)) / V, np.mean((y1 - y) ** 2) / (2 * V)] for y in melanges])
k = 100 * np.array(k)
for nom, moy, marge in zip(["G", "T_d", "Q", "T_c", "C"], k.mean(0), 2.36 * k.std(0, ddof=1) / 8**0.5):
    print(f"{nom:4} S = {moy[0]:6.3f} ± {marge[0]:.3f} %   total = {moy[1]:6.3f} ± {marge[1]:.3f} %")
