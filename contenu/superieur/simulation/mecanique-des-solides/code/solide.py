import numpy as np
from scipy.sparse import csc_array
from scipy.sparse.linalg import spsolve

E, nu, e = 210000, 0.3, 10             # MPa, sans unité, mm
D = np.array([[1, nu, 0], [nu, 1, 0], [0, 0, (1 - nu) / 2]])
D *= E / (1 - nu**2)                   # contraintes planes

def ddl(t):                            # 2 inconnues par nœud
    return np.c_[2 * t, 2 * t + 1].ravel()

def forme(p):                          # p : les trois sommets
    x, y = p.T
    gx = np.roll(y, -1) - np.roll(y, 1)
    gy = np.roll(x, 1) - np.roll(x, -1)
    B, aire = np.zeros((3, 6)), x @ gx / 2
    B[0, 0::2] = B[2, 1::2] = gx / (2 * aire)
    B[1, 1::2] = B[2, 0::2] = gy / (2 * aire)
    return B, aire

def assembler(P, T):                   # P : nœuds, T : triangles
    I, J, V = [], [], []
    for t in T:
        B, aire = forme(P[t])
        I += [*np.repeat(ddl(t), 6)]
        J += [*np.tile(ddl(t), 6)]
        V += [*(e * aire * B.T @ D @ B).flat]
    return csc_array((V, (I, J)), shape=(2 * len(P), 2 * len(P)))

def resoudre(K, b, fixe, valeurs):     # fixe : inconnues imposées
    U = np.zeros(len(b))
    U[fixe] = valeurs
    libre = np.setdiff1d(np.arange(len(b)), fixe)
    U[libre] = spsolve(K[libre][:, libre], (b - K @ U)[libre])
    return U

def contraintes(P, T, U):              # σx, σy, τ par triangle
    return np.array([D @ forme(P[t])[0] @ U[ddl(t)] for t in T])

if __name__ == "__main__":             # déformation uniforme
    P = np.array([[0, 0], [100, 0], [100, 100], [0, 100], [40, 60]])
    T = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
    x, y = P.T
    exact = np.c_[3e-4 * x + 1e-4 * y, 2e-4 * x - 1e-4 * y].ravel()
    U = resoudre(assembler(P, T), np.zeros(10), np.arange(8), exact[:8])
    print("U4 =", U[8:].round(6) + 0.0, "mm")
    print(contraintes(P, T, U).round(2) + 0.0)
    print("D·ε =", (D @ [3e-4, -1e-4, 3e-4]).round(2))
