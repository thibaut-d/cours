import numpy as np

n = 5  # masses en ligne
A = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1)

def viser(A, d=None, tol=1e-10):
    x = np.zeros(n)
    x[0] = 1
    for tour in range(1000):
        mu = x @ (A @ x)  # x a pour longueur 1
        if np.linalg.norm(A @ x - mu * x) < tol:
            return mu, tour
        if d is None:
            y = A @ x
        else:
            y = np.linalg.solve(A - d * np.eye(n), x)
        x = y / np.linalg.norm(y)
    return mu, None

print("exact   ", *(f"{2 - 2 * np.cos(k * np.pi / 6):.6f}" for k in range(1, 6)))
for nom, d in ("A x", None), ("d = 0", 0), ("d = 0.9", 0.9):
    mu, tours = viser(A, d)
    print(f"{nom:8s} {mu:.6f} {tours:4d}")
