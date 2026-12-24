import numpy as np
from scipy.linalg import eigh
from solide import D, E

L, h, rho = 200, 5, 7.85e-9            # mm, mm, tonne/mm³
sx, sy, g = np.array([-1, 1, 1, -1]), np.array([-1, -1, 1, 1]), 3**-0.5

def rectangle(a, b, remede):           # quatre points de Gauss
    K = np.zeros((8, 8))
    for r, s in (-g, -g), (g, -g), (g, g), (-g, g):
        B = np.zeros((3, 8))
        B[0, 0::2] = sx * (1 + s * sy) / (2 * a)
        B[1, 1::2] = sy * (1 + r * sx) / (2 * b)
        if remede:                     # glissement lu au centre
            r = s = 0
        B[2, 0::2] = sy * (1 + r * sx) / (2 * b)
        B[2, 1::2] = sx * (1 + s * sy) / (2 * a)
        K += B.T @ D @ B * a * b / 4
    N = (1 + np.outer(sx, sx) / 3) * (1 + np.outer(sy, sy) / 3) / 16
    return K, rho * a * b * np.kron(N, np.eye(2))

def frequence(nx, ny, remede):
    Ke, Me = rectangle(L / nx, h / ny, remede)
    n = 2 * (nx + 1) * (ny + 1)
    K, M = np.zeros((n, n)), np.zeros((n, n))
    for q in range(nx * (ny + 1)):
        if q % (ny + 1) < ny:
            t = np.array([q, q + ny + 1, q + ny + 2, q + 1])
            d = np.c_[2 * t, 2 * t + 1].ravel()
            K[np.ix_(d, d)] += Ke
            M[np.ix_(d, d)] += Me
    k = 2 * (ny + 1)                   # le côté gauche est tenu
    w2 = eigh(K[k:, k:], M[k:, k:], eigvals_only=True)
    return np.sqrt(w2[0]) / (2 * np.pi)

print(f"f1        {0.1615 * h / L**2 * np.sqrt(E / rho):6.1f} Hz")
for nx, ny in (20, 1), (40, 1), (40, 2), (80, 4):
    f = [frequence(nx, ny, remede) for remede in (False, True)]
    print(f"{nx} × {ny}     {f[0]:6.1f} Hz   {f[1]:6.1f} Hz")
