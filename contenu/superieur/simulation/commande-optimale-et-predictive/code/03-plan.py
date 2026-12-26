import numpy as np
from scipy.optimize import linprog

h = np.arange(6, 30)  # de 6 h à 6 h
soir = (h >= 18) & (h < 24)
G = np.array([[2.5 * 0.9 ** (i - j) if j <= i else 0 for j in range(24)] for i in range(24)])

def plan(prix_soir, froid):
    dehors, prix = np.where(soir, froid, 5), np.where(soir, prix_soir, 10)
    libre, T = [], 19.0
    for d in dehors:      # l’air sans chauffage
        T = 0.9 * T + 0.1 * d
        libre.append(T)
    libre = np.array(libre)
    r = linprog(prix, np.vstack([-G, G]), np.r_[libre - 19, 21 - libre], bounds=(0, 1.2))
    return r.x, libre + G @ r.x, r.fun

for prix_soir, froid in ((10, -5), (20, -5), (10, -13)):
    u, T, cout = plan(prix_soir, froid)
    print(prix_soir, froid, ":", (u[9:13] + 1e-9).round(2), f"kW, {T[11]:.2f} °C, {cout:.1f} c")
