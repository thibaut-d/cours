import numpy as np
from filtre import A, B, ROND
from mesure import angles
from scipy import sparse

I = sparse.identity(40)
d = sparse.diags([-1, 1], [0, 1], (39, 40))
D = sparse.vstack([sparse.kron(I, d), sparse.kron(d, I)]).tocsc()
D = D[:, ROND.ravel()].tocsr()
D = D[abs(D).sum(1).A1 > 0]  # les sauts entre pixels voisins
S = sparse.vstack([D, sparse.identity(ROND.sum())]).tocsr()


def matrice(N):  # poids de chaque pixel, en 4 points, sur les cases
    M, j = np.zeros((N, 40, ROND.sum())), np.arange(ROND.sum())
    for i, phi in enumerate(angles(N)):
        for u, w in ((-1, -1), (-1, 1), (1, -1), (1, 1)):
            a, b = A[ROND] + u / 4, B[ROND] + w / 4
            s = np.round(a * np.cos(phi) + b * np.sin(phi) + 19.5, 9)
            g = np.floor(s).astype(int)
            M[i, g, j] += (1 - s + g) / 4
            M[i, g + 1, j] += (s - g) / 4
    return M.reshape(N * 40, -1)


def iterative(y, gamma, beta=0, tours=25, rho=4):  # ADMM, avec x >= 0
    M, n = matrice(y.shape[1]), D.shape[0]
    K = M.T @ M + beta**2 * (D.T @ D).toarray() + rho * (S.T @ S).toarray()
    K, X = np.linalg.inv(K), np.zeros((len(y), 40, 40))
    for k in range(0, len(y), 100):  # cent pièces à la fois
        My = M.T @ y[k:k + 100].reshape(-1, len(M)).T
        z, u = np.zeros((2, S.shape[0], My.shape[1]))
        for _ in range(tours):
            x = K @ (My + rho * (S.T @ (z - u)))
            v = S @ x
            v *= 1.7  # on va un peu plus loin que le calcul
            v += u - 0.7 * z
            np.clip(v, -gamma / rho, gamma / rho, out=u)
            u[n:] = np.minimum(v[n:], 0)  # ce qui rendrait x négatif
            np.subtract(v, u, out=z)  # petits sauts mis à zéro
        X[k:k + 100, ROND] = x.T
    return X


if __name__ == "__main__":
    from mesure import METAL, compter, ombres
    from piece import fabriquer
    rng = np.random.default_rng([2026, 0])
    y = compter(ombres(fabriquer(rng, 3, (1, 1))[:1], 12), 16000, rng)
    print(y.size, "mesures pour", int(ROND.sum()), "pixels")
    for gamma in (0.02, 0.07, 0.2):
        X = iterative(y, gamma)[0] / METAL * 100
        bulle, metal = X[22:24, 21:23].mean(), X[26:30, 12:16].mean()
        print(f"force {gamma:4} : métal {metal:4.0f} %, bulle {bulle:4.0f} %")
