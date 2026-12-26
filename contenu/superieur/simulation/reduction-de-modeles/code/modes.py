import numpy as np
from mur import nuit, section

mur = section(0.01)
C = mur[0]
echelon = np.full(288, 10.0)  # dehors : de 20 à 10 °C, d'un coup
X = np.hstack([nuit(mur, h, echelon) for h in (5, 12, 30)])
poids = np.sqrt(C)[:, None]
U, sig, _ = np.linalg.svd(poids * X, full_matrices=False)
V = U / poids  # modes : V.T @ (C * V) = I
total = (sig**2).sum()

if __name__ == "__main__":
    print(X.shape)
    face = slice(-mur[3], None)  # points côté pièce
    for k in 1, 2, 3, 5, 7, 10:
        P = V[:, :k] @ (V[:, :k].T @ (C[:, None] * X))
        perte = 100 * (sig[k:] ** 2).sum() / total
        pire = abs(X - P).max(), abs(X - P)[face].max()
        print(f"{k:2d} {perte:9.5f} % {pire[0]:6.2f} {pire[1]:6.3f}")
