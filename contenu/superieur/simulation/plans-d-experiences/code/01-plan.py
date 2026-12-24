from itertools import combinations, product
import numpy as np

# Les 16 combinaisons de x1 à x4 ; x1 change le plus vite.
base = np.array([ligne[::-1] for ligne in product((-1, 1), repeat=4)])
x1, x2, x3, x4 = base.T
X = np.column_stack([x1, x2, x3, x4, x1 * x2 * x3, x2 * x3 * x4])
print(X.shape, "XᵀX = 16 I:", np.array_equal(X.T @ X, 16 * np.eye(6)))

groupes = {}
for i, j in combinations(range(6), 2):
    colonne = tuple(X[:, i] * X[:, j])
    groupes.setdefault(colonne, []).append(f"x{i + 1}x{j + 1}")
for noms in groupes.values():
    print(" = ".join(noms))
seuls = [abs(X.T @ np.array(c)).max() for c in groupes]
print("max |x · xx| =", max(seuls))
