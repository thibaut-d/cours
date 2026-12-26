import numpy as np
from scipy.optimize import linprog
from bilan import maison, prix

clair = np.array([0]*6 + [2, 8, 13, 17, 20, 21, 21, 20, 17, 13, 8, 2] + [0]*6) / 10
gris = np.array([0]*6 + [1, 2, 3, 4, 4, 5, 5, 4, 4, 3, 2, 1] + [0]*6) / 10

def plan(prevu, t, E, B=5):  # de t à minuit ; rend les charges et les décharges
    n = 24 - t
    I, Z, h = np.eye(n), np.zeros((n, n)), np.arange(n)
    A = np.block([[I, -I, -I, I, Z], [Z, Z, -0.95 * I, I / 0.95, I - np.eye(n, k=-1)]])
    cout = np.r_[prix[t:], np.full(n, -8), 1e-3 * (n - h), 1e-3 * (n - h), np.zeros(n)]
    b = np.r_[maison[t:] - prevu[t:], E, np.zeros(n - 1)]
    x = linprog(cout, A_eq=A, b_eq=b, bounds=[(0, None)] * 2 * n + [(0, B / 2)] * 2 * n + [(0, B)] * n).x
    return x[2 * n : 3 * n], x[3 * n : 4 * n]

for recalcule in (False, True):
    E, facture, (c, d) = 0.0, 0.0, plan(clair, 0, 0.0)
    for t in range(24):
        if recalcule:  # l'heure en cours est lue, l'écart s'efface de 20 % par heure
            ecart = gris[t] / clair[t] - 1 if clair[t] else 0
            cc, dd = plan(np.where(np.arange(24) == t, gris, clair * (1 + ecart * 0.8 ** abs(np.arange(24) - t))), t, E)
            c[t], d[t] = cc[0], dd[0]
        d[t] = min(d[t], 0.95 * E)
        E = min(E + 0.95 * c[t] - d[t] / 0.95, 5)
        r = maison[t] - gris[t] + c[t] - d[t]
        facture += prix[t] * max(r, 0) - 8 * max(-r, 0)
    print("recalcul" if recalcule else "veille  ", f"{facture:.1f} centimes")
