import numpy as np

def vent(x, y):
    r2 = x**2 + y**2
    return -200 * y / r2, 200 * x / r2

def tour(xc, yc, r, n=1000):
    a = (np.arange(n) + 0.5) * 2 * np.pi / n
    v1, v2 = vent(xc + r * np.cos(a), yc + r * np.sin(a))
    return np.mean(-v1 * np.sin(a) + v2 * np.cos(a)) * 2 * np.pi * r

for xc, yc, r in [(0, 0, 10), (0, 0, 40), (50, -25, 10), (50, -25, 40)]:
    print((xc, yc), f"r = {r} m : {tour(xc, yc, r):z.1f} m²/s")
