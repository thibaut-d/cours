from math import hypot, pi

GM = 4 * pi**2  # ua³/an²
h = 0.001       # an

def energie(x, y, vx, vy):
    return (vx**2 + vy**2) / 2 - GM / hypot(x, y)

x, y, vx, vy = 1.0, 0.0, 0.0, 2 * pi
E0 = energie(x, y, vx, vy)
for n in range(1, 10001):
    q = -GM / hypot(x, y) ** 3
    ax, ay = q * x, q * y
    x, y, vx, vy = x + h * vx, y + h * vy, vx + h * ax, vy + h * ay
    if n in (1000, 2000, 5000, 10000):
        ecart = 100 * (energie(x, y, vx, vy) - E0) / abs(E0)
        print(f"{n * h:4.0f} : {hypot(x, y):.3f} ua  {ecart:+.1f} %")
