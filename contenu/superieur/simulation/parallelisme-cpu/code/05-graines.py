import numpy as np


def compter(rng, n):            # grains tombes dans l'etang
    x, y = 100 * rng.random((2, n))
    d = np.hypot(x - 50, y - 50)
    u = np.arctan2(y - 50, x - 50)
    bord = 1 + 0.25 * np.cos(2 * u) + 0.15 * np.sin(3 * u)
    return int(np.sum(d < 24.7117 * bord))


n = 100_000
pareils = [np.random.default_rng(2026) for _ in range(4)]
print([compter(g, n) for g in pareils])

enfants = np.random.SeedSequence(2026).spawn(4)
k = [compter(np.random.default_rng(e), n) for e in enfants]
print(k, sum(k))
print(10_000 * sum(k) / (4 * n), "m²")
