import numpy as np
from scipy.sparse.linalg import LinearOperator, cg

n, pas, N, beta, r = 48, 0.2, 12, 0.3, np.random.default_rng([2026, 82])
fruit = ((0, 0, 4, 0.2), (-0.6, 0.5, 1.2, 0.2), (2.2, -1.2, 0.6, -0.2))
c, fins = (np.arange(n) - 23.5) * pas, (np.arange(4 * n) - 95.5) * pas / 4
A, y = np.zeros((N, n, n * n)), np.zeros((N, 4 * n))
for i, phi in enumerate(np.arange(N) * np.pi / N):
    s = (c * np.cos(phi) - c[:, None] * np.sin(phi)).ravel()
    A[i] = np.maximum(1 - np.abs(s - c[:, None]) / pas, 0) * pas  # poids de chaque pixel
    for a, b, R, v in fruit:
        y[i] += 2 * v * np.sqrt(np.maximum(R**2 - (fins - a * np.cos(phi) - b * np.sin(phi))**2, 0))
part = np.exp(-y).reshape(N * n, 4).mean(1)
y, A = -np.log(np.maximum(r.poisson(50000 * part), 1) / 50000), A.reshape(N * n, n * n)
d = np.diff(np.eye(n), axis=0)
D = np.vstack([np.kron(np.eye(n), d), np.kron(d, np.eye(n))])
M = LinearOperator((n * n, n * n), lambda v: A.T @ (A @ v) + beta**2 * (D.T @ (D @ v)))
x, info = cg(M, A.T @ y, rtol=1e-6)
print(A.shape, info, f"{np.sqrt(np.mean((y - A @ x)**2)):.3f}")
print(*(f"{x[i * n + j]:z.2f}" for i, j in ((21, 20), (12, 34), (29, 34), (2, 24))))
