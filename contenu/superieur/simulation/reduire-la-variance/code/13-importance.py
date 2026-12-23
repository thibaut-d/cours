import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(2026)

def essai(centre, largeur, n):
    G = rng.normal(centre[0], 4 * largeur, n)
    T_d = rng.normal(centre[1], 1.5 * largeur, n)
    f = norm.pdf(G, 40, 4) * norm.pdf(T_d, 5, 1.5)
    g = norm.pdf(G, centre[0], 4 * largeur) * norm.pdf(T_d, centre[1], 1.5 * largeur)
    y = f / g * (G * (20 - T_d) - 200 > 700)
    marge = 1.96 * y.std(ddof=1) / np.sqrt(n)
    print(f"{np.sum(y > 0):5d} / {n}   p = {1e4 * y.mean():.1f} ± {1e4 * marge:.1f} / 10000", end="   ")
    print(f"n_e = {y.sum() ** 2 / np.sum(y ** 2):.0f}")

essai((40, 5), 1, 10_000)
essai((49, 1.6), 1, 1_000)
essai((49, 1.6), 0.4, 1_000)
