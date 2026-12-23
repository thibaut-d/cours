import numpy as np
from scipy.integrate import solve_ivp

A = 3600 * np.array([[-240 / 0.10e6, 200 / 0.10e6],
                     [200 / 1.34e6, -200 / 1.34e6]])

def f(t, u):
    return A @ u

def jac(t, u):  # jacobienne de f
    return A

for T in (1, 24):
    ref = solve_ivp(f, (0, T), [15, 15], method="RK45")
    print(f"{T} h")
    for m in ("Radau", "BDF", "LSODA"):
        s = solve_ivp(f, (0, T), [15, 15], method=m, jac=jac)
        ecart = max(abs(s.y[:, -1] - ref.y[:, -1]))
        print(f"  {m:5} RK45 > 3 fois : {ref.nfev > 3 * s.nfev}, accord a 0.05 : {ecart < 0.05}")
