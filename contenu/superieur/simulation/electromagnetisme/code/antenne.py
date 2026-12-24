import numpy as np
from yee import avancer, c, dx, eps0, mu0

message = [1, 0, 1, 1]
dt = dx / c


def courant(t):  # A/m, un temps fort toutes les 3 ns
    return sum(m * np.exp(-((t / 1e-9 - 3 * k - 3) ** 2)) for k, m in enumerate(message))


E, B = np.zeros(1001), np.zeros(1000)
film = []
for n in range(700):
    film.append(E.copy())
    avancer(E, B, dt)
    E[500] -= dt / (eps0 * dx) * courant((n + 0.5) * dt)

for d in (1, 3):  # distance en m
    vu = np.array(film)[:, 500 + round(d / dx)]
    t = [d / c + 3e-9 * (k + 1) for k in range(4)]
    print(f"{d} m:", *[f"{vu[round(s / dt)]:z.1f}" for s in t])
print(f"mu0 c / 2 = {mu0 * c / 2:.1f}")
