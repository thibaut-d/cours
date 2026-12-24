import numpy as np
from solide import assembler, contraintes, resoudre

R, F = 10, 60000                       # mm, N

def mailler(n):                        # un quart de plaque, 100 × 50 mm
    i, m = np.arange(n + 1), n // 3
    x = np.minimum(100, 100 * (n - i) / (n - m))
    bord = np.c_[x, np.minimum(50, 50 * i / m)]
    a = np.pi / 2 * i / n
    trou = R * np.c_[np.cos(a), np.sin(a)]
    s = (i / n) ** 2                   # serré près du trou
    P = trou + s[:, None, None] * (bord - trou)
    q = (np.arange(n)[:, None] * (n + 1) + np.arange(n)).ravel()
    T = [np.c_[q, q + n + 1, q + n + 2], np.c_[q, q + n + 2, q + 1]]
    return P.reshape(-1, 2), np.concatenate(T)

def mises(s):
    x, y, t = s.T
    return np.sqrt(x**2 - x * y + y**2 + 3 * t**2)

if __name__ == "__main__":
    for n in 12, 24, 48:
        P, T = mailler(n)
        x, y = P.T
        bout = np.flatnonzero(x > 100 - 1e-9)
        b, part = np.zeros(2 * len(P)), F / 100 * np.diff(y[bout]) / 2
        b[2 * bout[:-1]] += part       # la moitié de F sur ce quart
        b[2 * bout[1:]] += part
        gauche, bas = np.flatnonzero(x < 1e-9), np.flatnonzero(y < 1e-9)
        K = assembler(P, T)
        U = resoudre(K, b, np.r_[2 * gauche, 2 * bas + 1], 0)
        v = mises(contraintes(P, T, U))
        cx, cy = P[T[v.argmax()]].mean(axis=0)
        retenue = -2 * (K @ U)[2 * gauche].sum() / 1000
        print(f"T = {len(T):4d}   {v.max():.1f} MPa", end="")
        print(f"   ({cx:.1f} ; {cy:.1f})   {retenue:.2f} kN")
