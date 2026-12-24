import numpy as np

n, pas, N = 48, 0.2, 60  # cases, cm, angles
fruit = ((0, 0, 4, 0.2), (-0.6, 0.5, 1.2, 0.2), (2.2, -1.2, 0.6, -0.2))
c = (np.arange(n) - 23.5) * pas
k = np.abs(np.subtract.outer(np.arange(n), np.arange(n)))
h = np.where(k % 2, -1 / (np.pi * np.maximum(k, 1))**2, 0) / pas**2  # rampe
h[k == 0] = 1 / (4 * pas**2)
simple, image = np.zeros((n, n)), np.zeros((n, n))
for phi in np.arange(N) * np.pi / N:
    y = np.zeros(n)
    for a, b, R, v in fruit:
        y += 2 * v * np.sqrt(np.maximum(R**2 - (c - a * np.cos(phi) - b * np.sin(phi))**2, 0))
    s = c * np.cos(phi) - c[:, None] * np.sin(phi)
    simple += np.interp(s, c, y) * np.pi / N
    image += np.interp(s, c, h @ y * pas) * np.pi / N
for i, j in ((21, 20), (12, 34), (29, 34), (2, 24)):  # noyau, chair, trou, air
    print(f"{simple[i, j]:5.2f} {image[i, j]:z6.2f}")
