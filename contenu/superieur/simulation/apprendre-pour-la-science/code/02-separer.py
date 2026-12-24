import numpy as np

rng = np.random.default_rng([2026, 0])
n, t = 24, np.repeat([3, 7, 28, 90.0], 3)  # gâchées, âges des 12 cubes
q, t, g = np.repeat(rng.uniform(0.35, 0.65, n), 12), np.tile(t, n), np.repeat(np.arange(n), 12)
vraie = 140 * np.exp(-2.6 * q) * (1 - np.exp((0.25 - q) / 0.05)) * np.exp(0.25 * (1 - np.sqrt(28 / t)))
y = vraie + rng.normal(0, 3, n)[g] + rng.normal(0, 1, len(q))
X = np.column_stack([q, np.log(t)])

def erreur(pli, l):  # processus gaussien, trois plis
    e = []
    for k in range(3):
        a, b = pli != k, pli == k  # apprendre, deviner
        m, s = X[a].mean(0), X[a].std(0)
        rho = lambda U, V: np.exp(-np.sum(((U[:, None] - V) / s / l)**2, axis=2) / 2)
        c = np.linalg.solve(rho(X[a], X[a]) + 0.09 * np.eye(a.sum()), (y[a] - y[a].mean()) / y[a].std())
        e.append(rho(X[b], X[a]) @ c * y[a].std() + y[a].mean() - y[b])
    return np.sqrt(np.mean(np.concatenate(e)**2))

X, y, g = X[:216], y[:216], g[:216]  # 18 gâchées ; les 6 autres attendent
hasard = np.random.default_rng(3).permutation(216) % 3
for l in (0.2, 1, 4):
    print(f"l = {l:3}   au hasard {erreur(hasard, l):.1f}   par gâchée {erreur(g % 3, l):.1f} MPa")
