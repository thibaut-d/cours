import numpy as np

def tours(A, b, frais, k):  # k tours depuis 0
    x = np.zeros(len(b))
    for _ in range(k):
        lu = x if frais else x.copy()  # Gauss-Seidel relit x, Jacobi une copie
        for i in range(len(b)):
            x[i] = (b[i] - A[i] @ lu + A[i, i] * lu[i]) / A[i, i]
    return x

K = np.array([[2., -1], [-1, 2]])
S = np.array([[1, .8, .8], [.8, 1, .8], [.8, .8, 1]])
for A, juste in ((K, [2., 1]), (S, [1., 1, 1])):
    b = A @ juste
    M = np.diag(np.diag(A)), np.tril(A)  # Jacobi, Gauss-Seidel
    rho = [max(abs(np.linalg.eigvals(np.eye(len(b)) - np.linalg.solve(m, A)))) for m in M]
    print("rho", np.round(rho, 3), np.linalg.eigvalsh(A).min() > 0)
    for k in (2, 4, 20):
        print(k, np.round(tours(A, b, False, k), 3), np.round(tours(A, b, True, k), 3))
