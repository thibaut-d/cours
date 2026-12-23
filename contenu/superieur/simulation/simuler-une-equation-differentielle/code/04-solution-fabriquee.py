import numpy as np

k = 0.01326
s = lambda t: np.array([20 * np.sin(t), 10 * np.sin(2 * t), 20 * np.cos(t), 20 * np.cos(2 * t)])
ds = lambda t: np.array([20 * np.cos(t), 20 * np.cos(2 * t), -20 * np.sin(t), -40 * np.sin(2 * t)])

def q(t):  # ecrit a part, depuis l'equation
    x, y, vx, vy = s(t)
    w = (vx**2 + vy**2) ** 0.5
    return ds(t) - [vx, vy, -k * w * vx, -9.81 - k * w * vy]

def f(t, u, air):
    v = abs(u[2:]) if air else np.hypot(u[2], u[3])
    return np.concatenate([u[2:], -k * v * u[2:] - [0, 9.81]]) + q(t)

for etape, air in ((0, 0), (1, 0), (0, 1)):  # 1 : faute glissee expres
    for n in (5, 10, 20):
        u, h = s(0), 1 / n
        for t in np.arange(n) / n:
            a = f(t, u, air)
            b = f(t + h / 2, u + h / 2 * a, air)
            c = f(t + h / 2, u + h / 2 * (a if etape else b), air)
            u = u + h / 6 * (a + 2 * b + 2 * c + f(t + h, u + h * c, air))
        print(etape, air, f": h = {h:.2f} s, {1000 * np.hypot(*(u - s(1))[:2]):8.4f} mm")
