from math import pi, sqrt

GM, h = 4 * pi**2, 0.001  # ua³/an², an

def energie(x, y, vx, vy):
    return (vx**2 + vy**2) / 2 - GM / sqrt(x * x + y * y)

x, y, vx, vy = 1.5, 0.0, 0.0, 2 * pi * sqrt(1 / 3)
E0, plus_grand = energie(x, y, vx, vy), 0.0
q = -GM / sqrt(x * x + y * y) ** 3
for n in range(1, 1_000_001):
    vx, vy = vx + h / 2 * q * x, vy + h / 2 * q * y
    x, y = x + h * vx, y + h * vy
    q = -GM / sqrt(x * x + y * y) ** 3
    vx, vy = vx + h / 2 * q * x, vy + h / 2 * q * y
    plus_grand = max(plus_grand, abs(energie(x, y, vx, vy) - E0))
    if n in (1000, 10_000, 100_000, 1_000_000):
        print(f"{n:8d} : {100 * plus_grand / abs(E0):.4f} %")
