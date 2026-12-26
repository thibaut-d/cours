import numpy as np
from scipy.optimize import least_squares

a, m, w = 0.1, 12, 1
s = (np.arange(12) + 0.5) / 12
X, T = [z.ravel() for z in np.meshgrid(s, s)]    # 144 points de collocation
g, zero, un = np.linspace(0, 1, 20), np.zeros(20), np.ones(20)

def reseau(th, x, t):
    p, q, b, v = th[:-1].reshape(4, m)
    h = np.tanh(np.outer(x, p) + np.outer(t, q) + b)
    u_t, u_xx = (1 - h**2) @ (q * v), -2 * h * (1 - h**2) @ (p**2 * v)
    return h @ v + th[-1], u_t - a * u_xx

def ecarts(th):                                  # carrés additionnés : la perte
    depart = reseau(th, g, zero)[0] - np.sin(np.pi * g)
    bords = np.r_[reseau(th, zero, g)[0], reseau(th, un, g)[0]]
    return np.r_[reseau(th, X, T)[1] / 12, np.sqrt(w / 20) * depart, np.sqrt(w / 40) * bords]

rng = np.random.default_rng(2026)
th = least_squares(ecarts, rng.normal(0, 1, 4 * m + 1), max_nfev=40).x
x, t = [z.ravel() for z in np.meshgrid(g, g)]
exact = np.sin(np.pi * x) * np.exp(-a * np.pi**2 * t)
E = 100 * np.sqrt(np.mean((reseau(th, x, t)[0] - exact) ** 2) / np.mean(exact**2))
print("perte < 1e-4 :", np.sum(ecarts(th) ** 2) < 1e-4, "  E < 1 % :", E < 1)
