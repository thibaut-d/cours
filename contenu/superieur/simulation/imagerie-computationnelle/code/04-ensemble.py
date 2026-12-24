import numpy as np
from scipy.optimize import minimize

k = np.arange(1, 33)
D2 = 4 * np.sin(np.pi * k / 64)**2
S, b = 0.01 / (D2 + 0.01), 1e-4
M = np.exp(-2j * np.pi * np.outer(k, np.arange(9)) / 64) / 9
def perte(v):
    H, q = M @ v[:9], np.exp(v[9]) * D2
    u = abs(H)**2
    N, d = S * q**2 + b * u, u + q
    du = (b * d - 2 * N) / d**3
    dq = (2 * S * q * d - 2 * N) / d**3
    return (N / d**2).sum(), np.r_[2 * ((du * H.conj()) @ M).real, dq @ q]
def dose(t):
    return min(perte(np.r_[t, w])[0] for w in np.arange(-10, 1, 0.25))
r, bornes = np.random.default_rng([2026, 83, 12]), [(0, 1)] * 9 + [(-10, 1)]
fins = [minimize(perte, np.r_[r.random(9), -5], jac=True, bounds=bornes).x[:9] for _ in range(20)]
tous = [np.array([m >> c & 1 for c in range(9)]) for m in range(1, 512)]
fentes = [np.arange(9) < c for c in range(1, 10)]
for liste in (fentes, [np.round(t) for t in fins], tous):
    print(f"{min(dose(t) for t in liste)**0.5:.3f}")
