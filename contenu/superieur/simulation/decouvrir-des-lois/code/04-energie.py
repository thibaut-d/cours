import numpy as np

a, b, d, w = np.random.default_rng(2026).normal(size=(4, 10))  # 40 poids au hasard

def H(x, v):  # énergie du modèle : ressort connu, plus un réseau
    return v**2 / 2 + 50 * x**2 + w @ np.tanh(10 * a * x + b * v + d)

def pente(u):  # x′ = ∂H/∂v ; v′ = −∂H/∂x
    s = w * (1 - np.tanh(10 * a * u[0] + b * u[1] + d) ** 2)
    return np.array([u[1] + s @ b, -100 * u[0] - 10 * s @ a])

def pas(u, h):  # un pas de RK4
    p = pente(u)
    q = pente(u + h / 2 * p)
    r = pente(u + h / 2 * q)
    return u + h / 6 * (p + 2 * q + 2 * r + pente(u + h * r))

for h in (0.04, 0.02, 0.01):
    suite = [np.array([0.2, 0.0])]
    for _ in range(round(10 / h)):
        suite.append(pas(suite[-1], h))
    x, v = np.array(suite).T
    appris = np.array([H(*u) for u in suite])
    vraie = v**2 / 2 + 50 * x**2 + 250 * x**4
    print(f"h = {h:.2f} s   H : écart {np.ptp(appris):.0e} J   vraie énergie : écart {np.ptp(vraie):.1f} J")
