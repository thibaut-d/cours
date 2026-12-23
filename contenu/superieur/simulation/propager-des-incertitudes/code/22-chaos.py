import numpy as np
from numpy.polynomial import legendre

def duree(G):
    T_eq = 5 + 600 / G
    return 400 / G * np.log((T_eq - 8) / (T_eq - 18))

for points in (2, 3, 4, 5):
    x, poids = legendre.leggauss(points)
    y = duree(40 + 4 * x)
    j = np.arange(points)
    L = legendre.legvander(x, points - 1)
    c = (2 * j + 1) * ((poids / 2 * y) @ L)
    s = np.sqrt(np.sum(c[1:] ** 2 / (2 * j[1:] + 1)))
    print(points, f"{c[0]:.4f} h  {s:.4f} h ", np.round(c[:3], 3))
G = np.random.default_rng(2026).uniform(36, 44, 10_000)
print(f"n = 10000 : {duree(G).mean():.2f} h  {duree(G).std(ddof=1):.2f} h")
