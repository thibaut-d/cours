import numpy as np

def gram_schmidt(A):
    Q = np.zeros(A.shape)
    for j in range(A.shape[1]):
        ombres = Q[:, :j] @ (Q[:, :j].T @ A[:, j])
        w = A[:, j] - ombres
        Q[:, j] = w / np.linalg.norm(w)
    return Q

def defaut(Q):  # plus grand produit scalaire entre deux colonnes
    return np.max(np.abs(np.triu(Q.T @ Q, 1)))

t = np.arange(100) / 10
for degre in (1, 3, 5, 12):
    A = np.vander(t, degre + 1, increasing=True)
    g, h = defaut(gram_schmidt(A)), defaut(np.linalg.qr(A)[0])
    print(f"{degre:2d}  {g:.1f} {g < 1e-6}  {h:.1f} {h < 1e-12}")
