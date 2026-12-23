import numpy as np

for x, y in [(2, 1), (1, 2), (-2, -1), (-1, -2)]:
    grad = np.array([30 * x**2 + 30 * y**2 - 150, 60 * x * y - 120])
    H = np.array([[60 * x, 60 * y], [60 * y, 60 * x]])
    print((x, y), grad, np.linalg.eigvalsh(H).round(1))
