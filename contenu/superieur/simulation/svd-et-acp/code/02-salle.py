import numpy as np

x, y = np.meshgrid(np.arange(40), np.arange(25))  # m
t = np.arange(240) / 10  # h
lieux = [np.exp(-x / 15), np.exp(-(((y - 2) / 5) ** 2)),
         np.exp(-((x - 39) ** 2 + (y - 12) ** 2) / 30), np.exp(-((x - 20) ** 2 + (y - 15) ** 2) / 4)]
heures = [3 * ((t > 6) & (t < 18)), 2 * np.exp(-(((t - 13) / 2) ** 2)),
          -2 * np.isin(np.floor(t), [8, 12, 17]), 0.2 * (np.floor(t) % 2)]
A = 18 + sum(np.outer(h, c) for h, c in zip(heures, lieux))
A += np.random.default_rng(2026).normal(0, 0.2, A.shape)  # °C

Ac = A - A.mean(axis=0)
U, sig, Vt = np.linalg.svd(Ac, full_matrices=False)
part = sig**2 / np.sum(sig**2)
print(A.shape, *sig[:5].round(1))
print(*(100 * part[:5]).round(1), "%")
A3 = (U[:, :3] * sig[:3]) @ Vt[:3]
print(f"{100 * part[:3].sum():.0f} %  {np.sqrt(np.mean((Ac - A3) ** 2)):.2f} °C")
