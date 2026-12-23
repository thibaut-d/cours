import numpy as np
from scipy.linalg import lu, lu_factor, lu_solve

A = np.array([[2.0, 1, 1], [4, 5, 3], [2, 7, 8]])
P, L, U = lu(A)
print(P.T @ A)
print(L.round(2))
print(U.round(2))
print(np.allclose(P.T @ A, L @ U))

F = lu_factor(A)
for b in [[7, 23, 40], [10, 30, 50]]:
    print(lu_solve(F, b).round(2))
