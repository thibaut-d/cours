import numpy as np
from scipy.optimize import minimize

def cout(p): return 35*p[0]**2 + 140*p[1]**2
def pente(p): return np.array([70*p[0], 280*p[1]])
G = np.array([[12.5, 0], [6.25, 12.5]])

for limite in (18, 18.1, 19):
    def marge(p): return np.array([12.5, 8.75]) + G @ p - limite
    r = minimize(cout, [1, 1], jac=pente, method="SLSQP",
                 constraints=dict(type="ineq", fun=marge))
    mu = r.multipliers
    print(f"{limite} °C : x = {r.x[0]:.3f} kW, y = {r.x[1]:.3f} kW, f = {r.fun:.2f} c")
    print(f"  mu = {mu[0]:z.2f} ; {mu[1]:z.2f} c/°C")
    equilibre = np.abs(pente(r.x) - G.T @ mu).max() < 1e-3
    permis, signe = min(marge(r.x)) > -1e-6, min(mu) > -1e-6
    print("  KKT :", equilibre, permis, signe, max(abs(mu * marge(r.x))) < 1e-3)
