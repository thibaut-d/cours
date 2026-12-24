import numpy as np
from ekf import BALISES, PAS, Q, R, montrer, trajet


def points(x, P, kappa):
    n = len(x)
    G = np.linalg.cholesky((n + kappa) * P).T
    w = np.full(2 * n + 1, 0.5 / (n + kappa))
    w[0] = kappa / (n + kappa)
    return np.vstack([x, x + G, x - G]), w


def ukf(z, x, P, kappa=1):
    suite = []
    for zk, b in zip(z, BALISES):
        x, P = x + PAS, P + Q  # le mouvement est une ligne droite
        Xi, w = points(x, P, kappa)
        d = np.hypot(*(Xi - b).T)  # la distance, pour chaque point
        m = w @ d
        S = w @ (d - m) ** 2 + R
        K = (w * (d - m)) @ (Xi - x) / S
        x, P = x + K * (zk - m), P - S * np.outer(K, K)
        suite.append((x, P))
    return map(np.array, zip(*suite))


if __name__ == "__main__":
    cap, w = points(np.zeros(1), np.radians([[20.0]]) ** 2, 2)
    a = 10 * np.cos(cap[:, 0])
    m = w @ a
    print(*(f"{c:z.1f}° -> {v:.2f} m" for c, v in zip(np.degrees(cap[:, 0]), a)), sep="   ")
    print(f"a = {m:.2f} m, σ = {np.sqrt(w @ (a - m) ** 2):.2f} m")
    X, z = trajet()
    montrer(*ukf(z, np.zeros(2), np.diag([1, 2.01**2])), X)
