import numpy as np
from scipy.optimize import curve_fit, least_squares

t = np.arange(41) / 2  # heures
bruit = np.random.default_rng([2026, 2]).normal(0, 0.2, 41)
y = np.round(20 - 15 * np.exp(-t / 10) + bruit, 1)  # °C

def modele(t, G, C):  # G en W/K, C en MJ/K
    return 5 + 600 / G * (1 - np.exp(-0.0036 * G * t / C))

q, V = curve_fit(modele, t, y, p0=[100, 1])
u = np.sqrt(np.diag(V))  # erreurs types
print(f"G = {q[0]:.2f} ± {2.02 * u[0]:.2f} W/K")
print(f"C = {q[1]:.3f} ± {2.02 * u[1]:.3f} MJ/K")
print(f"rho(G, C) = {V[0, 1] / u[0] / u[1]:.2f}")

z = least_squares(lambda q: y - modele(t, *q), [100, 1], x_scale=[40, 1])
print(z.success, z.x.round(3), f"s = {np.sqrt(2 * z.cost / 39):.3f} °C")
