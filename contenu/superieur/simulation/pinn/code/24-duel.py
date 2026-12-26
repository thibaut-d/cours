import numpy as np
from scipy.linalg import solve_banded

def solveur(k, N, a=0.1):                        # Crank-Nicolson, N pas en x et en t
    x, r = np.linspace(0, 1, N + 1), a * N / 2
    M = np.full((3, N - 1), -r)
    M[1] = 1 + 2 * r
    U = [np.sin(k * np.pi * x)]
    for _ in range(N):
        u = U[-1]
        d = u[1:-1] + r * (u[:-2] - 2 * u[1:-1] + u[2:])
        U.append(np.r_[0, solve_banded((1, 1), M, d), 0])
    exact = np.sin(k * np.pi * x) * np.exp(-a * (k * np.pi) ** 2 * x[:, None])
    return 100 * np.sqrt(np.mean((np.array(U) - exact) ** 2) / np.mean(exact**2))

for k in (1, 2, 4, 8):
    print(f"k = {k}", *(f"{solveur(k, N):8.3f} %" for N in (20, 40, 80)))
