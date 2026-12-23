from math import isclose


def piece(T, duree, dt):    # °C, h, h
    Ts = [T]
    for i in range(round(duree / dt)):
        T = T - 40 * (T - 5) * dt * 3600 / 1.44e6
        Ts.append(T)
    return Ts


Ts = piece(20, 10, 0.1)
sorti = 0
for T in Ts[:-1]:
    sorti = sorti + 40 * (T - 5) * 0.1 * 3600    # J
rendu = 1.44e6 * (20 - Ts[-1])    # J
print(f"{sorti / 1e6:.4f} MJ  {rendu / 1e6:.4f} MJ")
print(sorti == rendu, isclose(sorti, rendu, rel_tol=1e-9))
