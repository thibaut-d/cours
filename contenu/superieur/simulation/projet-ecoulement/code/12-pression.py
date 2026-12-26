import numpy as np
from scipy.fft import dct, idct
from scipy.linalg import solve_banded

nx, ny = 84, 80
s = np.random.default_rng(2026).normal(size=(nx, ny))
colonne = 2 * np.ones(nx)
colonne[0], colonne[-1] = 1, 3
rang = 2 - 2 * np.cos(np.pi * np.arange(ny) / ny)
S = dct(s, axis=1, norm="ortho")
Q = np.empty_like(S)
for k in range(ny):
    bande = np.array([-np.ones(nx), colonne + rang[k], -np.ones(nx)])
    Q[:, k] = solve_banded((1, 1), bande, -S[:, k])
q = idct(Q, axis=1, norm="ortho")
g = np.pad(q, 1, mode="edge")
g[-1] = -g[-2]
defaut = g[2:, 1:-1] + g[:-2, 1:-1] + g[1:-1, 2:] + g[1:-1, :-2] - 4*q - s
print(nx * ny)
print(abs(defaut).max() < 1e-11)
