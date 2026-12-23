import numpy as np
from scipy.special import j0

f, Z0, Z1, lam = 25.0, 300.0, 285.0, 0.55e-3
zi = 1 / (1 / f - 1 / Z0)
t = (np.arange(400) + 0.5) / 400

print(" N   flou  Airy  half (um)")
for N in (4, 5.6, 8, 11, 16, 22):
    D = f / N
    c = D * zi * (1 / Z1 - 1 / Z0)
    A = 2.44 * lam * zi / D
    r = np.linspace(0, c + A, 1500)
    q = np.pi * D * r / (lam * zi)
    retard = np.pi * D * D / (4 * lam) * (1 / Z1 - 1 / Z0) * t**2
    onde = (j0(np.outer(q, t)) * t * np.exp(1j * retard)).mean(axis=1)
    part = 2 * np.cumsum(abs(onde) ** 2 * q) * q[1]
    half = 2 * np.interp(0.5, part, r)
    print(f"{N:4.1f} {1e3 * c:5.1f} {1e3 * A:5.1f} {1e3 * half:5.1f}")
