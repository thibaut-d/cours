import numpy as np

lam, T, g = 720, 50, 28  # voitures/h, s, s
q, s, h = lam / 3600, 0.5, 0.25  # voitures/s, voitures/s, s
plein, x = 2 * h, 15 * h  # voitures par case, longueur (m)
n = np.full(round(300 / x), q * h)  # le feu est à droite
retard, loin = 0.0, 0.0
for k in range(round(20 * T / h)):
    t = k * h
    offre = np.minimum(s * h, (plein - n) / 3)
    F = np.minimum(np.minimum(n, s * h), np.append(offre[1:], s * h))
    if t % T >= g:
        F[-1] = 0.0
    n = n + np.append(q * h, F[:-1]) - F
    if t >= 10 * T:  # après dix cycles
        retard += (n.sum() - len(n) * q * h) * h
        dense = np.flatnonzero(n > plein / 2)
        loin = max(loin, 300 - x * dense[0] if len(dense) else 0)
print(f"{retard / (10 * q * T):.1f} s  {loin:.0f} m")
print(f"{(T - g)**2 / (2 * T * (1 - q / s)):.1f} s")
