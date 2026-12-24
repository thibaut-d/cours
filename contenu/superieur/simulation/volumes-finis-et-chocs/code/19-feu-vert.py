import numpy as np

dx, dt = 0.1, 2.5 / 3600  # km, h


def Q(r):
    return r * (120 - 0.9 * r)


def godunov(g, d):  # ce qui veut sortir, ce qui peut entrer
    return np.minimum(Q(np.minimum(g, 200 / 3)), Q(np.maximum(d, 200 / 3)))


def saut(g, d):  # toujours un saut, jamais une détente
    return np.where(120 - 0.9 * (g + d) >= 0, Q(g), Q(d))


for flux in (godunov, saut):
    r = np.where(np.arange(100) < 40, 400 / 3, 0)  # feu en x = 0
    for minute in (1, 2):
        for n in range(24):
            F = flux(np.r_[400 / 3, r], np.r_[r, 0])
            r = r - dt / dx * (F[1:] - F[:-1])
        print(flux.__name__, minute, "min", f"{dx * r[40:].sum():5.1f}")
