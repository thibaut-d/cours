import numpy as np
from kalman import filtrer, journee

X, z = journee()
for alpha in (0.01, 0.1, 0.5, 1, 2, 10, 100):
    *_, nu, S = filtrer(z, alpha)
    lnL = -0.5 * np.sum(np.log(2 * np.pi * S) + nu**2 / S)
    e = nu / np.sqrt(S)
    r1 = np.sum(e[1:] * e[:-1]) / np.sum(e**2)
    print(f"{alpha:6.2f}  lnL {lnL:8.1f}  khi2 {np.sum(e**2):7.1f}  r1 {r1:z5.2f}")
