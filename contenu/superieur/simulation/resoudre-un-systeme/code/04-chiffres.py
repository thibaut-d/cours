import numpy as np

for n in [4, 8, 10]:
    i = np.arange(1, n + 1)
    A = 1 / (i[:, None] + i - 1)
    x = np.ones(n)
    b = A @ x
    y = np.linalg.solve(A, b)
    k = int(np.log10(np.linalg.cond(A)))
    err = np.linalg.norm(y - x) / np.linalg.norm(x)
    res = np.linalg.norm(b - A @ y) / np.linalg.norm(b)
    print(f"n = {n:2}  k = {k:2}", err < 1e-10, err < 10.0 ** (k - 15), res < 1e-14)
