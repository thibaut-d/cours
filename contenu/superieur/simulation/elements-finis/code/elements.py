import numpy as np
from scipy.sparse import csc_array
from scipy.sparse.linalg import spsolve

def assembler(P, T, lam=1.6):          # P : nœuds, T : triangles
    I, J, V = [], [], []
    for t in T:
        x, y = P[t].T
        gx = np.roll(y, -1) - np.roll(y, 1)
        gy = np.roll(x, 1) - np.roll(x, -1)
        aire = x @ gx / 2
        Ke = lam * (np.outer(gx, gx) + np.outer(gy, gy)) / (4 * aire)
        I += [*np.repeat(t, 3)]
        J += [*np.tile(t, 3)]
        V += [*Ke.flat]
    return csc_array((V, (I, J)), shape=(len(P), len(P)))

def resoudre(K, b, fixe, valeurs):     # fixe : nœuds imposés
    U = np.zeros(len(b))
    U[fixe] = valeurs
    libre = np.setdiff1d(np.arange(len(b)), fixe)
    U[libre] = spsolve(K[libre][:, libre], (b - K @ U)[libre])
    return U

if __name__ == "__main__":             # petit triangle rectangle de 1 cm
    P = np.array([[0, 0], [0.01, 0], [0, 0.01]])
    print(assembler(P, [[0, 1, 2]]).toarray().round(3) + 0.0)
