import numpy as np

rng = np.random.default_rng(2026)
C, Te, q = 400, 5, 660        # Wh/K, °C dehors, W de chauffage
T, G_vrai = 20.0, 44.0        # la pièce, que le programme fabrique
x, P = np.array([20.0, 40.0]), np.diag([0.04, 9.0])  # air et G crus, doute
Q, R = np.diag([0.1**2, 0.04**2 / 24]), 0.2**2
for h in range(1, 721):       # un relevé par heure, 30 jours
    T = Te + q / G_vrai + (T - Te - q / G_vrai) * np.exp(-G_vrai / C) + rng.normal(0, 0.1)
    z = T + rng.normal(0, 0.2)
    a, eq = np.exp(-x[1] / C), Te + q / x[1]
    F = np.array([[a, -q / x[1]**2 * (1 - a) - (x[0] - eq) * a / C], [0, 1]])
    x = np.array([eq + (x[0] - eq) * a, x[1]])       # prévoir
    P = F @ P @ F.T + Q
    K = P[:, 0] / (P[0, 0] + R)                      # corriger
    x, P = x + K * (z - x[0]), P - np.outer(K, P[0])
    if h in (1, 24, 72, 240, 720):
        print(f"{h:3d} h : G = {x[1]:.1f} ± {1.96 * P[1, 1] ** 0.5:.1f} W/K")
