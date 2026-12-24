import numpy as np
from scipy.stats import qmc

def sortie(x):  # fonction d'Ishigami
    a, b, c = x.T
    return np.sin(a) + 7 * np.sin(b) ** 2 + 0.1 * c**4 * np.sin(a)

def indices(N, hasard):
    u = qmc.Sobol(6, rng=hasard).random(N) * 2 * np.pi - np.pi
    x1, x2 = u[:, :3], u[:, 3:]
    y1, y2 = sortie(x1), sortie(x2)
    V, lignes = np.concatenate([y1, y2]).var(), []
    for i in range(3):
        m = x1.copy()
        m[:, i] = x2[:, i]  # la table 1, avec une colonne de la table 2
        y = sortie(m)
        lignes.append([np.mean(y2 * (y - y1)) / V, np.mean((y1 - y) ** 2) / (2 * V)])
    return np.array(lignes)

for N in (64, 1024):
    k = np.array([indices(N, np.random.default_rng([2026, N, j])) for j in range(8)])
    moy, marge = k.mean(0), 2.36 * k.std(0, ddof=1) / 8**0.5
    print("N =", N, "  simulations :", 8 * N * 5)
    for i in range(3):
        print(f"  x{i + 1}  S = {moy[i, 0]:z6.3f} ± {marge[i, 0]:.3f}   total = {moy[i, 1]:z6.3f} ± {marge[i, 1]:.3f}")
