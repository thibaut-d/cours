import numpy as np

def f(x, y):
    return 1000 + 10 * x**3 + 30 * x * y**2 - 150 * x - 120 * y

s = 0.0001
a = np.arange(0, 360)
u1, u2 = np.cos(np.radians(a)), np.sin(np.radians(a))
pentes = (f(2 + s * u1, 2 + s * u2) - f(2, 2)) / s
i = np.argmax(pentes)
print(a[i], "deg", pentes[i].round(1), "m/km")

g = np.array([90, 120])
angle = np.degrees(np.arctan2(g[1], g[0]))
print(angle.round(1), "deg", np.linalg.norm(g), "m/km")
