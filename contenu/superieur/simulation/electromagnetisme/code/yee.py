import numpy as np

eps0, mu0 = 8.8541878188e-12, 1.25663706127e-6
c = 1 / np.sqrt(eps0 * mu0)
dx = 0.01
x = np.arange(1001) * dx  # 10 m, E = 0 aux deux bouts


def avancer(E, B, dt):
    B -= dt / dx * (E[1:] - E[:-1])
    E[1:-1] -= dt / (eps0 * mu0 * dx) * (B[1:] - B[:-1])


def depart(Co, w):  # bosse en 2 m, vers la droite
    dt = Co * dx / c
    f = lambda s: np.exp(-(((s - 2) / w) ** 2))
    return f(x), f(x[:-1] + dx / 2 + c * dt / 2) / c, dt


def sommet(E):
    i = int(np.argmax(E))
    g, m, d = E[i - 1 : i + 2]
    return x[i] + dx * (g - d) / (g - 2 * m + d) / 2


if __name__ == "__main__":
    for w in (0.10, 0.03):
        for Co in (1, 0.5):
            E, B, dt = depart(Co, w)
            n = round(20e-9 / dt)
            for _ in range(n):
                avancer(E, B, dt)
            v = (sommet(E) - 2) / (n * dt)
            print(f"{w:.2f} m, Co = {Co}: {v / 1e6:.1f}")
