import numpy as np

m, k, c, T = 100, 1e6, 1700, 0.063  # valeurs cachées, période lue
t = np.arange(250) / 500
b = np.sqrt(k / m - (c / (2 * m))**2)
vrai = np.exp(-c * t / (2 * m)) * (np.cos(b * t) + c / (2 * m * b) * np.sin(b * t))

def frottement(y, r):
    haut = lambda j: y[..., abs(t - j * T) < T / 4].max(axis=-1)
    d = np.log(haut(0) / haut(r)) / r
    return 2 * d / np.hypot(2 * np.pi, d) * np.sqrt(k * m)

y = np.round(vrai + np.random.default_rng(2026).normal(0, 0.03, 250), 2)
essais = np.round(vrai + np.random.default_rng(1).normal(0, 0.03, (2000, 250)), 2)
for r in (1, 2, 4, 6):
    p = frottement(essais, r)
    print(r, *(f"  {v:5.0f}" for v in (frottement(vrai, r), frottement(y, r), p.mean(), p.std())), " kg/s")
