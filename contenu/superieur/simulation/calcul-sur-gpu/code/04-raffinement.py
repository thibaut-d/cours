import numpy as np
from scipy.linalg import lu_factor, lu_solve

n, tirage = 100, np.random.default_rng(2026)
v, w = tirage.standard_normal((2, n))
Hv = np.eye(n) - 2 * np.outer(v, v) / (v @ v)
Hw = np.eye(n) - 2 * np.outer(w, w) / (w @ w)

for p in (2, 4, 6, 8, 10):
    A = Hv @ np.diag(np.logspace(0, -p, n)) @ Hw
    b = A @ np.ones(n)
    LU = lu_factor(A.astype(np.float32))
    x = lu_solve(LU, b.astype(np.float32)).astype(np.float64)
    corrections = 0
    while np.abs(x - 1).max() > 1e-6 and corrections < 20:
        residu = b - A @ x
        x = x + lu_solve(LU, residu.astype(np.float32))
        corrections += 1
    tout64 = lu_solve(lu_factor(A), b)
    bon = "ok" if np.abs(tout64 - 1).max() < 1e-6 else "echec"
    print(f"1e{p}", corrections if corrections < 20 else "echec", "float64", bon)
