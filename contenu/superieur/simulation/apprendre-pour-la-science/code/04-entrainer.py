import numpy as np

rng = np.random.default_rng([2026, 0])
q, t = np.repeat(rng.uniform(0.35, 0.65, 24), 12), np.tile(np.repeat([3, 7, 28, 90.0], 3), 24)
vraie = 140 * np.exp(-2.6 * q) * (1 - np.exp((0.25 - q) / 0.05)) * np.exp(0.25 * (1 - np.sqrt(28 / t)))
y = (vraie + np.repeat(rng.normal(0, 3, 24), 12) + rng.normal(0, 1, 288))[:, None]
X, A, C, J = np.column_stack([q, np.log(t)]), slice(0, 144), slice(144, 216), slice(216, 288)
X, my, sy = (X - X[A].mean(0)) / X[A].std(0), y[A].mean(), y[A].std()  # 12 gâchées seulement

rng = np.random.default_rng(1)
W, b, v, c = rng.normal(0, 0.7, (2, 12)), rng.uniform(-1, 1, 12), rng.normal(0, 0.15, (12, 1)), 0.0
def E(s):  # erreur typique, en MPa
    return np.sqrt(np.mean(((np.tanh(X[s] @ W + b) @ v + c) * sy + my - y[s])**2))

mieux = (np.inf,)
for tour in range(1, 4001):
    i = rng.integers(0, 144, 16)  # un lot de 16 cubes
    h = np.tanh(X[i] @ W + b)
    mu_y = 2 * (h @ v + c - (y[i] - my) / sy) / 16
    mu_z = mu_y @ v.T * (1 - h**2)
    W, b = W - 0.1 * X[i].T @ mu_z, b - 0.1 * mu_z.sum(0)
    v, c = v - 0.1 * h.T @ mu_y, c - 0.1 * mu_y.sum()
    if tour % 100 == 0 and E(C) < mieux[0]:
        mieux = (E(C), tour, W, b, v, c)
    if tour in (100, 500, 1000, 2000, 4000):
        print(f"{tour:4d}  apprendre {E(A):.1f}  choisir {E(C):.1f} MPa")
_, tour, W, b, v, c = mieux
print(f"arrêt au tour {tour} : choisir {E(C):.1f}, juger {E(J):.1f} MPa")
