import numpy as np
from pas import discret

F, b, Q = discret(1 / 6)
R, H, I = 0.2**2, np.array([[1.0, 0.0]]), np.eye(2)
PHI = 40 * 5 + 600 * (np.arange(144) >= 48)  # watts : dehors, puis chauffage


def filtrer(z, alpha=1):
    x, P, suite = np.array([20.0, 17.0]), np.diag([1.0, 9.0]), []
    for zk, phi in zip(z, PHI):
        xp, Pp = F @ x + b * phi, F @ P @ F.T + alpha * Q
        nu, S = zk - H @ xp, H @ Pp @ H.T + R
        K = np.linalg.solve(S, H @ Pp).T
        x, J = xp + K @ nu, I - K @ H
        P = J @ Pp @ J.T + K * R @ K.T
        suite.append((x, P, xp, Pp, nu[0], S[0, 0]))
    return map(np.array, zip(*suite))


def journee(graine=2028):
    rng, G, x, X = np.random.default_rng(graine), np.linalg.cholesky(Q), np.array([20.0, 20.0]), []
    for phi in PHI:
        x = F @ x + b * phi + G @ rng.normal(size=2)
        X.append(x)
    return np.array(X), np.array(X)[:, 0] + rng.normal(0, 0.2, len(PHI))


if __name__ == "__main__":
    X, z = journee()
    x, P, *_ = filtrer(z)
    for k in (0, 2, 5, 11, 47, 95, 143):
        s = 1.96 * P[k, 1, 1] ** 0.5
        print(f"{(k + 1) / 6:5.2f} h  z {z[k]:5.2f}  mur {x[k, 1]:5.2f} ± {s:.2f}  vrai {X[k, 1]:5.2f}")
