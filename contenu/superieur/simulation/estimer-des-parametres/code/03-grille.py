import numpy as np

t = np.arange(6)[:, None]  # heures
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])[:, None]  # °C
tau = np.linspace(2, 40, 3801)

ln_L = -np.sum((y - 5 - 15 * np.exp(-t / tau))**2, axis=0) / (2 * 0.2**2)
L = np.exp(ln_L - ln_L.max())
plat, voisines = np.ones(tau.size), np.exp(-(tau - 8)**2 / 2)

for prior in (plat, voisines):
    p = prior * L
    p = p / np.trapezoid(p, tau)
    moyenne = np.trapezoid(tau * p, tau)
    ecart = np.sqrt(np.trapezoid((tau - moyenne)**2 * p, tau))
    F = np.append(0, np.cumsum((p[1:] + p[:-1]) / 2 * np.diff(tau)))
    a, b = np.interp([0.025, 0.975], F, tau)
    print(f"{moyenne:.2f} h  écart type {ecart:.2f} h   95 %: {a:.2f} - {b:.2f}")
