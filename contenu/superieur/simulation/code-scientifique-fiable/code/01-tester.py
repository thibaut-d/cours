from math import exp

G = 40        # W/K
C = 1.44e6    # J/K


def piece(T, duree, dt):    # °C, h, h
    for i in range(round(duree / dt)):
        T = T - G * (T - 5) * dt * 3600 / C
    return T


calcule = piece(20, 10, 0.1)
exact = 5 + 15 * exp(-10 / 10)
print(f"{calcule:.2f} °C  {exact:.2f} °C")
assert abs(calcule - exact) <= 0.05, "piece(20, 10, 0.1)"
print("OK")
