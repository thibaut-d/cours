import numpy as np

for A in ([[4, 2], [2, 10]], [[4, 6], [6, 5]], [[4, 100], [2, 10]]):
    A = np.array(A)
    print(A.tolist(), "A = A.T :", np.allclose(A, A.T))
    try:
        print(np.linalg.cholesky(A).tolist())
    except np.linalg.LinAlgError as e:
        print(e)
