import numpy as np
from scipy.sparse import csc_array
from elements import assembler, resoudre

P = np.array([[0, 0], [1, 0], [1, 1], [0, 1], [0.3, 0.6]])
T = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
plan = 5 + 15 * P[:, 0] + 10 * P[:, 1]
bord = [0, 1, 2, 3]
K = assembler(P, T)
faux = K.toarray()
faux[4, 1] *= 1.1                      # un seul coefficient faux
print(f"plan : {plan[4]:.3f} °C")
for nom, A in ("K", K), ("faux", csc_array(faux)), ("2 K", 2 * K):
    somme = abs(A.sum(axis=1)).max()
    U = resoudre(A, np.zeros(5), bord, plan[bord])
    print(f"{nom:4s}   {somme:.3f}   {U[4]:.3f} °C")
