import numpy as np

dx = 0.1  # km ; densités en voitures par km, temps en heures


def Q(r):
    return r * (120 - 0.9 * r)


for dt, pas in ((2.4, 10), (12, 2)):  # secondes : 24 s dans les deux cas
    r = np.where(np.arange(60) < 30, 100, 400 / 3)
    entre, avant = 0, dx * r.sum()
    for n in range(pas):
        g, d = np.r_[100, r], np.r_[r, 400 / 3]  # voisins de chaque interface
        a = np.maximum(abs(120 - 1.8 * g), abs(120 - 1.8 * d))
        F = (Q(g) + Q(d)) / 2 - a / 2 * (d - g)
        entre += dt / 3600 * (F[0] - F[-1])
        r = r - dt / 3600 / dx * (F[1:] - F[:-1])
    print(f"{dt:4.1f} s {r.min():7.1f} {r.max():7.1f} /km  {avant:.1f} + {entre:.1f} = {dx * r.sum():.1f}")
