import numpy as np

def tchebychev(n, L):
    j = np.arange(n + 1)
    x = L / 2 * (1 - np.cos(np.pi * j / n))
    c = np.r_[2, np.ones(n - 1), 2] * (-1.0) ** j
    X = x[:, None] - x + np.eye(n + 1)
    D = np.outer(c, 1 / c) / X
    return x, D - np.diag(D.sum(axis=1))

for n in (4, 6, 8):
    x, D = tchebychev(n, 0.2)
    A = D @ D - 100 * np.eye(n + 1)
    b = np.zeros(n + 1)
    A[[0, n]] = np.eye(n + 1)[[0, n]]
    b[0], b[n] = 60, 20
    u = np.linalg.solve(A, b)
    vrai = 60 * np.sinh(2 - 10 * x) + 20 * np.sinh(10 * x)
    print(n, f"{abs(u - vrai / np.sinh(2)).max():.0e}")
