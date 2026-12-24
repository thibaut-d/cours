import numpy as np
from scipy.sparse import diags, eye, kron
from scipy.sparse.linalg import splu

N, nu, dt = 32, 0.01, 0.02
h = 1 / N
d = np.r_[1, 2 * np.ones(N - 2), 1]
K = diags([d, -np.ones(N - 1), -np.ones(N - 1)], [0, 1, -1])
A = (kron(K, eye(N)) + kron(eye(N), K)).tolil()
A[0, 0] += 1
A = splu(A.tocsc())
u, v = np.zeros((N + 1, N + 2)), np.zeros((N + 2, N + 1))
i = slice(1, -1)
lap = lambda f: f[2:, i] + f[:-2, i] + f[i, 2:] + f[i, :-2] - 4 * f[i, i]
for _ in range(1000):
    u[:, 0], u[:, -1] = -u[:, 1], 2 - u[:, -2]
    v[0], v[-1] = -v[1], -v[-2]
    a, b = (u[1:, i] + u[:-1, i])**2 / 4, (v[i, 1:] + v[i, :-1])**2 / 4
    k = (u[:, 1:] + u[:, :-1]) * (v[1:] + v[:-1]) / 4
    du = nu * lap(u) / h - np.diff(a, axis=0) - np.diff(k[i], axis=1)
    dv = nu * lap(v) / h - np.diff(b, axis=1) - np.diff(k[:, i], axis=0)
    u[i, i] += dt / h * du
    v[i, i] += dt / h * dv
    s = np.diff(u[:, i], axis=0) + np.diff(v[i], axis=1)
    q = A.solve(-s.ravel()).reshape(N, N)
    u[i, i] -= np.diff(q, axis=0)
    v[i, i] -= np.diff(q, axis=1)
milieu = u[N // 2, i]
for y in 0.9531, 0.5, 0.4531, 0.1719:
    print(y, f"{np.interp(y, (np.arange(N) + 0.5) * h, milieu):.3f}")
