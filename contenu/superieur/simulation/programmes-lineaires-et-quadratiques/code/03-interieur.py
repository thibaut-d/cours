import numpy as np

# Quatre marges g = b - A @ p : scie, cabine, x >= 0, y >= 0
A = np.array([[2, 3], [4, 2], [-1, 0], [0, -1]])
b, c = np.array([60, 80, 0, 0]), np.array([90, 115])

p = np.array([10.0, 10.0])
print("     w       x       y     gain      mu1    mu2     4w")
for w in (200, 100, 10, 1, 0.1):
    for tour in range(50):
        g = b - A @ p
        pente = -c + w * A.T @ (1/g)
        H = w * A.T @ np.diag(1/g**2) @ A
        d = np.linalg.solve(H, -pente)
        while min(b - A @ (p + d)) <= 0:     # rester à l'intérieur
            d = d / 2
        p = p + d
    mu = w / (b - A @ p)
    print(f"{w:6.1f} {p[0]:7.3f} {p[1]:7.3f} {c @ p:8.1f} {mu[0]:8.2f} {mu[1]:6.2f} {4*w:6.1f}")
