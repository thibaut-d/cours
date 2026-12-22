import numpy as np

v = np.array([1, 1])
w = np.array([1, -1])
for A in [[[2, -1], [-1, 2]], [[1, 2], [2, 1]], [[-2, 1], [1, -2]]]:
    A = np.array(A)
    val = np.linalg.eigvalsh(A)
    print(A.tolist(), val.round(3), v @ A @ v, w @ A @ w)
