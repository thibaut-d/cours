import numpy as np

def f(x):
    return " ".join(f"{v:z7.2f}" for v in x)

A = np.array([[1, 1, 0], [0, 1, 1], [1, 0, -1.0]])
print(f(np.linalg.pinv(A) @ [13.3, 15, -2]))

A[2, 0] = 1.001
sig = np.linalg.svd(A, compute_uv=False)
print(f"{sig[0]:.2f} {sig[1]:.2f} {sig[2]:.5f}")
for lu in (-1.995, -1.985):
    b = [13, 15, lu]
    print(f(np.linalg.pinv(A) @ b), " |", f(np.linalg.pinv(A, rtol=0.01) @ b))
print(np.linalg.matrix_rank(A), np.linalg.matrix_rank(A, rtol=0.01))
