import numpy as np

A = np.array([[1.2, 0.4], [1.1, 1.2]])
U, sig, Vt = np.linalg.svd(A)

for k in range(2):  # signe : la plus grande coordonnée de v, en taille, est positive
    if Vt[k, np.argmax(np.abs(Vt[k]))] < 0:
        Vt[k], U[:, k] = -Vt[k], -U[:, k]

print(sig.round(3))
print(Vt.round(3))
print(U.round(3))
print(np.allclose(U @ np.diag(sig) @ Vt, A))
print(f"{sig[0] / sig[-1]:.2f}  {np.linalg.cond(A):.2f}")
