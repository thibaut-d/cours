import numpy as np
from numpy.polynomial import Polynomial

f = lambda t: 5 + 15 * np.exp(-t / 10)  # °C, t en heures
t = np.arange(11)
bruit = np.random.default_rng(2026).normal(0, 0.3, 11)
T = np.round(f(t) + bruit, 1)
x = np.linspace(0, 10, 1001)

print(*T)
for degre in (1, 2, 3, 4, 5, 8, 10):
    p = Polynomial.fit(t, T, degre)
    aux_points = np.sqrt(np.mean((p(t) - T)**2))
    pire = np.max(np.abs(p(x) - f(x)))
    print(f"{degre:2d} : {aux_points:.2f} {pire:.2f} °C")
