import numpy as np
from scipy.optimize import curve_fit

m, t = 100, np.arange(250) / 500

def modele(t, x0, k, c):  # mm, N/m, kg/s
    a = c / (2 * m)
    b = np.sqrt(k / m - a**2)
    return x0 * np.exp(-a * t) * (np.cos(b * t) + a / b * np.sin(b * t))

trouves = []
for graine in (2026, 2027, 2028):
    bruit = np.random.default_rng(graine).normal(0, 0.03, 250)
    y = np.round(modele(t, 1, 1e6, 1700) + bruit, 2)
    p, V = curve_fit(modele, t, y, [1, 9.9e5, 1500])
    u = np.sqrt(np.diag(V))
    trouves.append((p[2], u[2]))
    print(f"{p[0]:.3f} mm  {p[1]:.0f} ± {1.97*u[1]:.0f} N/m (95 %)  {p[2]:.0f} ± {1.97*u[2]:.0f} kg/s (95 %)  {V[0,2]/u[0]/u[2]:.2f}")
v, u = np.array(trouves).T
print(f"{v.mean():.0f} ± {1.97 * np.sqrt(sum(u**2)) / 3:.0f} kg/s (95 %)")
