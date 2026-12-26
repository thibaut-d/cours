import numpy as np
from numba import njit

def tableaux(v):
    r = np.zeros_like(v)
    r[1:-1, 1:-1] = (v[2:, 1:-1] + v[:-2, 1:-1] + v[1:-1, 2:]
                     + v[1:-1, :-2] - 4 * v[1:-1, 1:-1])
    return r

@njit
def boucles(v):
    r = np.zeros_like(v)
    for i in range(1, v.shape[0] - 1):
        for j in range(1, v.shape[1] - 1):
            r[i, j] = (v[i+1, j] + v[i-1, j] + v[i, j+1]
                       + v[i, j-1] - 4 * v[i, j])
    return r

v = np.random.default_rng(2026).normal(size=(168, 160))
print(abs(tableaux(v) - boucles(v)).max() < 1e-13)
