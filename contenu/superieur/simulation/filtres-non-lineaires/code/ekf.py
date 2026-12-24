import numpy as np

BALISES = [(12, 0)] * 7 + [(6, 6)] * 3  # une par relevé
PAS, I = np.array([1.0, 0.0]), np.eye(2)
Q, R = np.diag([0.1**2, 0.05**2]), 0.2**2


def trajet(graine=2026, cote=2):
    rng = np.random.default_rng(graine)
    x, X, z = np.array([0, cote]) + rng.normal(size=2) * [1, 0.2], [], []
    for b in BALISES:
        x = x + PAS + rng.normal(size=2) * [0.1, 0.05]
        X.append(x)
        z.append(np.hypot(*(x - b)) + rng.normal(0, 0.2))
    return np.array(X), np.array(z)


def ekf(z, x, P):
    suite, lnL = [], 0
    for zk, b in zip(z, BALISES):
        x, P = x + PAS, P + Q  # prédire ; ici F = I
        d = np.hypot(*(x - b))
        H = (x - b) / d  # la tangente, prise à l'état estimé
        nu, S = zk - d, H @ P @ H + R
        K = P @ H / S
        x, J = x + K * nu, I - np.outer(K, H)
        P = J @ P @ J.T + R * np.outer(K, K)
        lnL -= 0.5 * (np.log(2 * np.pi * S) + nu**2 / S)
        suite.append((x, P, lnL))
    return map(np.array, zip(*suite))


def montrer(x, P, X):
    for k in (0, 3, 6, 7, 9):
        m = 1.96 * np.sqrt(np.diag(P[k]))
        print(f"{k + 1:2d}  a {x[k, 0]:5.2f} ± {m[0]:.2f}  c {x[k, 1]:z5.2f} ± {m[1]:.2f}   ({X[k, 0]:.2f} ; {X[k, 1]:.2f})")


if __name__ == "__main__":
    X, z = trajet()
    for c0, s in ((2, 0.2), (0, 2.01)):  # couloir connu, puis inconnu
        print(f"c = {c0}, σ = {s}")
        x, P, _ = ekf(z, np.array([0.0, c0]), np.diag([1, s**2]))
        montrer(x, P, X)
