import numpy as np
from ajuster import tableau
from essai import piece, suite

u, e = np.tile(suite(), 3), np.random.default_rng(2026).normal(0, 0.1, 756)
y = np.zeros(758)  # deux zéros en trop, lus par y[-1] et y[-2]
for k in range(1, 756):
    vrai = piece() if k < 252 else piece(X=0.08)
    y[k] = vrai @ [y[k - 1], y[k - 2], u[k - 1], u[k - 2] if k > 1 else 0] + e[k]
A, y = tableau(y[:756], u, 2), y[:756]
for lam in (1, 0.98, 0.9):
    th, P, b1 = np.zeros(4), 100 * np.eye(4), []
    for phi, z in zip(A, y):
        K = P @ phi / (lam + phi @ P @ phi)
        th = th + K * (z - phi @ th)
        P = (P - np.outer(K, phi @ P)) / lam
        b1.append(th[2])
    print(f"λ = {lam:4.2f}  b₁ :", *(f"{b1[k]:5.2f}" for k in (251, 299, 359, 503)))
