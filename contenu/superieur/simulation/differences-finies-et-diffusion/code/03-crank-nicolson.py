import numpy as np
from scipy.linalg import solve_banded

alpha, dx, dt = 8e-7, 0.01, 600.0
r = alpha * dt / dx**2
T = np.full(21, 20.0)
T[0] = 5.0

A = np.zeros((3, 19))
A[0, 1:] = -r / 2
A[1, :] = 1 + r
A[2, :-1] = -r / 2

for n in range(36):
    b = T[1:-1] + r / 2 * (T[2:] - 2 * T[1:-1] + T[:-2])
    b[0] += r / 2 * T[0]
    b[-1] += r / 2 * T[-1]
    T[1:-1] = solve_banded((1, 1), A, b)

print("6 h", T[[1, 5, 10, 15]].round(2))
