import numpy as np
from scipy.linalg import solve_banded

def erreur(N, bug=False):
    x = np.linspace(0, 1, N + 1)
    dt = 1 / N
    r = dt * N**2
    f = lambda t: (np.pi**2 * np.cos(t) - np.sin(t)) * np.sin(np.pi * x)
    u = np.sin(np.pi * x)
    A = np.zeros((3, N - 1))
    A[0, 1:] = A[2, :-1] = -r / 2
    A[1, :] = 1 + r
    for n in range(N):
        t = n * dt
        s = f(t) if bug else (f(t) + f(t + dt)) / 2
        b = u[1:-1] + r / 2 * (u[2:] - 2 * u[1:-1] + u[:-2]) + dt * s[1:-1]
        u[1:-1] = solve_banded((1, 1), A, b)
    return np.abs(u - np.cos(1) * np.sin(np.pi * x)).max()

for bug in (False, True):
    e = [erreur(N, bug) for N in (10, 20, 40, 80)]
    p = np.log2(np.array(e[:-1]) / e[1:])
    print(" ".join(f"{v:.1e}" for v in e), p.round(2))
