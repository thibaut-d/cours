import numpy as np

eps0 = 8.8541878188e-12
q, n = 1e-9, 200  # charge en C, cases par bord
s = (np.arange(n) + 0.5) / n * 2 - 1
u, v = np.meshgrid(s, s)  # une face du cube de 2 m


def flux(x, y, z):
    total = 0
    for a, b, c in [(x, y, z), (y, z, x), (z, x, y)]:
        for d in (1 - a, 1 + a):  # distance aux deux faces
            r = np.sqrt(d**2 + (u - b) ** 2 + (v - c) ** 2)
            E = q / (4 * np.pi * eps0 * r**2)
            total += np.sum(E * d / r) * (2 / n) ** 2
    return total


print(f"q / eps0 = {q / eps0:.1f} V m")
for P in [(0, 0, 0), (0.5, 0.3, 0), (1.5, 0.3, 0)]:
    print(P, f"{flux(*P) + 0:z.1f} V m")
