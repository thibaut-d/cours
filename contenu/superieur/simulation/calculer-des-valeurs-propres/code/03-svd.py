import numpy as np

x, y = np.meshgrid(np.arange(40), np.arange(25))  # m
t = np.arange(240) / 10  # h
lieux = [np.exp(-x / 15), np.exp(-(((y - 2) / 5) ** 2)),
         np.exp(-((x - 39) ** 2 + (y - 12) ** 2) / 30), np.exp(-((x - 20) ** 2 + (y - 15) ** 2) / 4)]
heures = [3 * ((t > 6) & (t < 18)), 2 * np.exp(-(((t - 13) / 2) ** 2)),
          -2 * np.isin(np.floor(t), [8, 12, 17]), 0.2 * (np.floor(t) % 2)]
A = 18 + sum(np.outer(h, c) for h, c in zip(heures, lieux))
A += np.random.default_rng(2026).normal(0, 0.2, A.shape)  # °C
A -= A.mean(axis=0)

def base(Y):
    return np.linalg.qr(Y)[0]

tirage = np.random.default_rng(2027).normal(size=(1000, 13))
Q0 = base(A @ tirage)             # un passage
Q1 = base(A @ base(A.T @ Q0))     # deux passages de plus
print("exact", *np.linalg.svd(A, compute_uv=False)[:3].round(1))
for Q in (Q0, Q1):
    B = Q.T @ A                   # 13 × 1000
    perte = np.sqrt((np.sum(A**2) - np.sum(B**2)) / A.size)
    print("tirage", *np.linalg.svd(B, compute_uv=False)[:3].round(1), f" {perte:.2f} °C")
