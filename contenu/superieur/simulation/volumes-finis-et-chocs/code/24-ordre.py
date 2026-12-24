import numpy as np

m, k, t = 200 / 3, np.pi / 2, 1 / 60  # voitures/km ; 1/km ; h


def cumul(x, t):  # nombre exact de voitures entre 0 et x
    s = x
    for n in range(99):
        s = x - (120 - 1.8 * (40 + 10 * np.sin(k * s))) * t
    return 40 * s - 10 / k * np.cos(k * s) - 0.9 * t * (40 + 10 * np.sin(k * s)) ** 2


def euler(r, l, pente):
    a, b = r - np.roll(r, 1), np.roll(r, -1) - r
    p = pente * np.where(a * b > 0, np.sign(a) * np.minimum(abs(a), abs(b)), 0)
    g, d = np.minimum(r + p / 2, m), np.maximum(np.roll(r - p / 2, -1), m)
    F = np.minimum(g * (120 - 0.9 * g), d * (120 - 0.9 * d))
    return r - l * (F - np.roll(F, 1))


for N in (40, 80, 160, 320):
    x, e = np.linspace(0, 4, N + 1), []
    for pente, n in ((0, 11 * N // 40), (1, 11 * N // 20)):
        r = np.diff(cumul(x, 0)) * N / 4
        for i in range(n):
            u = euler(r, t / n * N / 4, pente)
            r = (r + euler(u, t / n * N / 4, 1)) / 2 if pente else u
        e.append(abs(r - np.diff(cumul(x, t)) * N / 4).sum() * 4 / N)
    print(f"{N:3d}  {e[0]:.3f}  {e[1]:.3f}")
