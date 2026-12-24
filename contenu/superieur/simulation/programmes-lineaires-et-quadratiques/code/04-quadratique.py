import numpy as np
from scipy.optimize import minimize

A, b = np.array([[2, 3, 1], [4, 2, 4]]), np.array([60, 80])
c = np.array([90, 115, 105])
H = 4 * np.eye(3)                 # chaque pièce de plus : 2 € de gain en moins
print("valeurs propres de H :", np.linalg.eigvalsh(H))

cout = lambda p: p @ H @ p / 2 - c @ p
pente = lambda p: H @ p - c
heures = dict(type="ineq", fun=lambda p: b - A @ p, jac=lambda p: -A)
r = minimize(cout, [1, 1, 1], jac=pente, method="SLSQP",
             bounds=[(0, None)] * 3, constraints=heures, options=dict(ftol=1e-10))
p, mu = r.x, r.multipliers
print("x, y, z =", *[f"{v:.2f}" for v in p], f"-> {-r.fun:.1f} €")
print(f"mu = {mu[0]:.2f} ; {mu[1]:.2f} €/h, heures libres =", *[f"{v:z.3f}" for v in b - A @ p])
ecart = pente(p) + A.T @ mu       # nul si x, y, z > 0
print("équilibre :", np.abs(ecart).max() < 1e-3, " signe :", min(mu) > -1e-6)
