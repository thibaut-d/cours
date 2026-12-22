import numpy as np

for a in [1, 1.001]:
    A = np.array([[1, 1, 0], [0, 1, 1], [a, 0, -1]])
    print(a, np.linalg.matrix_rank(A, tol=1e-9), np.linalg.matrix_rank(A, tol=0.01))
