import numpy as np
from scipy.optimize import least_squares
from releves import fabriquer
from reseau import logement

Td, P, air, face = fabriquer()
REGLER, CONTROLER = slice(24, 120), slice(120, 192)

def modele(q, h=3600, Q=200):
    G, b, C = logement(*q)
    E = np.eye(9)[:, ::3]
    M = np.linalg.inv(np.eye(9) * C / h + G)
    T, Ts = np.linalg.solve(G, b * Td[:24].mean() + E @ (P[:24].mean(axis=0) + Q)[:, None]), []
    for d, p in zip(Td, P):  # puissance relevée, température calculée
        T = M @ (C / h * T + b * d + E @ (p + Q)[:, None])
        Ts.append(T[:, 0])
    a, w = np.array(Ts)[:, ::3], np.array(Ts)[:, 2::3]
    return a, a - (a - w) * 2 / 3  # air, face du mur

def residus(q, faces, heures, Q=200):
    a, f = modele(q, Q=Q)
    return np.concatenate([(air - a)[heures].ravel(), (face - f)[heures].ravel()][: 1 + faces])

if __name__ == "__main__":
    for faces in (0, 1):
        z = least_squares(residus, [80, 30], method="lm", x_scale=[80, 30], args=(faces, REGLER))
        V = 2 * z.cost / (len(z.fun) - 2) * np.linalg.inv(z.jac.T @ z.jac)
        u = np.sqrt(np.diag(V))
        print("mur, air :", z.x.round(), "±", (1.96 * u).round(1), "W/K   rho", (V[0, 1] / u[0] / u[1]).round(3))
        print(f"    somme : {z.x.sum():.0f} ± {1.96 * np.sqrt(V.sum()):.1f} W/K")
