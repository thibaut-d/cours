import numpy as np
from ekf import ekf, trajet

X, z = trajet()
P0 = np.diag([1, 0.2**2])
xA, PA, lnA = ekf(z, np.array([0.0, 2.0]), P0)
xB, PB, lnB = ekf(z, np.array([0.0, -2.0]), P0)
pA = 1 / (1 + np.exp(lnB - lnA))  # moitié-moitié au départ
for k in (0, 3, 6, 7, 9):
    print(f"{k + 1:2d}  A {100 * pA[k]:3.0f} %  c {xA[k, 1]:5.2f}  B {100 * (1 - pA[k]):3.0f} %  c {xB[k, 1]:5.2f}  ({X[k, 1]:.2f})")
