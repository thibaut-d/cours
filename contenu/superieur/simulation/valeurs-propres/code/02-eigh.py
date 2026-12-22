import numpy as np

K = np.array([[2, -1], [-1, 2]])
B = np.array([[2, -1], [1, 2]])
for A in [K, B]:
    val, Q = np.linalg.eigh(A)
    v = Q[:, 0]
    print(val.round(3), np.allclose(A, A.T), np.allclose(A @ v, val[0] * v))
