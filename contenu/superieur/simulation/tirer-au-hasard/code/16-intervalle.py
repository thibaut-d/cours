import numpy as np


def etang(x, y):
    d = np.hypot(x - 50, y - 50)
    u = np.arctan2(y - 50, x - 50)
    bord = 1 + 0.25 * np.cos(2 * u) + 0.15 * np.sin(3 * u)
    return d < 24.7117 * bord


A = 100 * 100  # m²
for n in [100, 1000, 10000]:
    grains = 100 * np.random.default_rng(2026).random((n, 2))
    g = etang(grains[:, 0], grains[:, 1])
    s = g.std(ddof=1)
    marge = 1.96 * A * s / np.sqrt(n)
    print(f"{n:6d}: {A * g.mean():.0f} ± {marge:.0f} m²")
