import numpy as np
from scipy.linalg import solve_banded
def jour(N, P, jours, tours):  # N cases, P pas par jour
    g, he, hi = 1.6 / (0.12 / N), 20, 8  # échanges, W/(m²·K)
    v = np.full(N + 1, 2e6 * 0.12 / N * P / 86400)
    v[[0, -1]] /= 2
    t = np.arange(P + 1) / P
    dehors = 28 + 10 * np.cos(2 * np.pi * t) + 2 * np.sin(4 * np.pi * t)
    D = np.r_[g + he, np.full(N - 1, 2 * g), g + hi]
    entre = lambda T, d: np.r_[he * d, g * T[:-1]] + np.r_[g * T[1:], hi * 24] - D * T
    stock = lambda T: T + 5 * (1 + np.tanh(T - 26))
    T = 28 - 4 * (0.05 + 0.075 * np.arange(N + 1) / N) / 0.25
    for i in range(jours * P):
        avant, U = entre(T, dehors[i % P]), T
        for _ in range(tours):
            r = (avant + entre(U, dehors[i % P + 1])) / 2 - v * (stock(U) - stock(T))
            pente = v * (1 + 5 / np.cosh(U - 26) ** 2)
            bande = np.array([np.full(N + 1, -g / 2), pente + D / 2, np.full(N + 1, -g / 2)])
            U = U + solve_banded((1, 1), bande, r)
        T = U
        yield T[-1]
face = lambda *r: np.array([*jour(*r)])[-r[1] :][r[1] // 24 - 1 :: r[1] // 24]
fin = face(24, 480, 4, 3)
for tours in (1, 2, 3):
    print(tours, f"{abs(face(8, 48, 3, tours) - fin).max():.2f} °C")
