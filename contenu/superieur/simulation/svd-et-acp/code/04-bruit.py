import numpy as np

x, y = np.meshgrid(np.arange(40), np.arange(25))  # m
t = np.arange(240) / 10  # h
lieux = [np.exp(-x / 15), np.exp(-(((y - 2) / 5) ** 2)),
         np.exp(-((x - 39) ** 2 + (y - 12) ** 2) / 30), np.exp(-((x - 20) ** 2 + (y - 15) ** 2) / 4)]
heures = [3 * ((t > 6) & (t < 18)), 2 * np.exp(-(((t - 13) / 2) ** 2)),
          -2 * np.isin(np.floor(t), [8, 12, 17]), 0.2 * (np.floor(t) % 2)]
A = 18 + sum(np.outer(h, c) for h, c in zip(heures, lieux))
A += np.random.default_rng(2026).normal(0, 0.2, A.shape)  # °C

n, p = A.shape
sig = np.linalg.svd(A - A.mean(axis=0), compute_uv=False)
seuil = 0.2 * (np.sqrt(n) + np.sqrt(p) + 3)  # bruit de 0,2 °C
print(np.linalg.matrix_rank(A - A.mean(axis=0)), f"{seuil:.1f} °C", np.sum(sig > seuil))
cumul = np.cumsum(sig**2) / np.sum(sig**2)
print(*[np.sum(cumul < c) + 1 for c in (0.90, 0.95, 0.99)])
