import numpy as np
from ajuster import ajuster, tableau
from essai import piece, simuler, suite

rng = np.random.default_rng(2026)
u = suite()
z = simuler(piece(), u) + 0.2 * rng.normal(0, 1, 252).round(2)
u2 = np.repeat([-0.3, 0.6, -0.2, 0.3, -0.3], [36, 12, 54, 30, 12])
y2 = simuler(piece(), u2)
z2 = y2 + 0.2 * rng.normal(0, 1, 144)
rms = lambda e: np.sqrt(np.mean(e**2))
print(f"z[k−1]  : {rms(z2[1:] - z2[:-1]):.2f} °C")
for n in (1, 2, 4, 8, 12):
    th = ajuster(z, u, n)
    print(f"n = {n:2d}  : {rms(z2 - tableau(z2, u2, n) @ th):.2f} °C  {rms(simuler(th, u2) - y2):.2f} °C")
