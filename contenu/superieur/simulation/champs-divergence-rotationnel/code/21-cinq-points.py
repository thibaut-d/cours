import numpy as np

def cinq_points(g, x, y, h):
    voisins = g(x + h, y) + g(x - h, y) + g(x, y + h) + g(x, y - h)
    return (voisins - 4 * g(x, y)) / h**2

def relief(x, y):
    return 1000 + 10 * x**3 + 30 * x * y**2 - 150 * x - 120 * y

print(f"P : {cinq_points(relief, 2, 2, 0.1):.1f} m/km²")

def g(x, y):
    return np.exp(x + y)

for h in [0.2, 0.1, 0.05]:
    v = cinq_points(g, 0, 0, h)
    print(f"h = {h} : {v:.6f}, {v - 2:.6f}")
