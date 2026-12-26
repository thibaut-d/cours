import numpy as np
from scipy.linalg import expm, solve_discrete_are

h, c = 1 / 12, 0.72 / 1.34  # heures entre deux lectures ; échange du mur
M = np.array([[-8.64, 7.2, 0.036], [c, -c, 0], [0, 0, 0]])
E = expm(M * h)             # état : air et mur ; commande en watts
A, B = E[:2, :2], E[:2, 2:]
Q = np.diag([1.0, 0.0])     # points par °C² et par heure : l’air seul
for R in (0.625, 6.25, 62.5):  # points par kW² et par heure
    r = np.array([[R / 1e6]])
    P = solve_discrete_are(A, B, Q * h, r * h)
    K = np.linalg.solve(r * h + B.T @ P @ B, B.T @ P @ A)[0]
    lent = np.log(np.linalg.eigvals(A - B @ K[None]).real.max()) / h
    print(f"R {R:6.3f} : K {K[0]:3.0f} et {K[1]:3.0f} W/°C, {-1 / lent:.1f} h")
