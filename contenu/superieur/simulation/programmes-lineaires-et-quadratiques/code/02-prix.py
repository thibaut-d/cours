import numpy as np
from scipy.optimize import linprog

A = np.array([[2, 3, 1], [4, 2, 4]])     # scie, cabine : h par pièce
c = np.array([90, 115, 105])             # gains, € par pièce

for scie in (60, 61, 130):
    b = np.array([scie, 80])
    r = linprog(-c, A_ub=A, b_ub=b)      # linprog minimise ; x, y, z >= 0
    mu = -r.ineqlin.marginals            # signe changé : prix en €/h
    print(f"{scie} h : x, y, z =", *[f"{v:z.1f}" for v in r.x], f"-> {-r.fun:.0f} €")
    print(f"   mu = {mu[0]:z.1f} ; {mu[1]:z.1f} €/h, plafond {b @ mu:.0f} €")
    permis = min(b - A @ r.x) > -1e-6 and min(r.x) > -1e-6
    payees = min(mu) > -1e-6 and min(mu @ A - c) > -1e-6
    print("  ", permis, payees, abs(b @ mu - c @ r.x) < 1e-6)
