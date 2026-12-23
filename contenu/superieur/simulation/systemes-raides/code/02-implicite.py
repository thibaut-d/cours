import numpy as np
from scipy.linalg import lu_factor, lu_solve

A = 3600 * np.array([[-240 / 0.10e6, 200 / 0.10e6],
                     [200 / 1.34e6, -200 / 1.34e6]])
I, h = np.eye(2), 1.0  # pas en heures

for nom, p in (("implicite", 1), ("trapezes ", 0.5)):
    lu = lu_factor(I - p * h * A)  # une seule fois
    u = np.array([15.0, 15.0])
    air = []
    for i in range(10):
        b = u + (1 - p) * h * (A @ u)
        u = lu_solve(lu, b)
        air.append(5 + u[0])
    print(nom, *(f"{x:.2f}" for x in air[:5]), "... 10 h :", f"{air[-1]:.2f} °C")
