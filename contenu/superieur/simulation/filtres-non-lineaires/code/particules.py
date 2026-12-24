import numpy as np
from ekf import BALISES, PAS, Q, R, trajet


def recopier(w, u):
    """Rééchantillonnage systématique : N dents régulières, un seul tirage u."""
    dents = (u + np.arange(len(w))) / len(w)
    return np.minimum(np.searchsorted(np.cumsum(w), dents), len(w) - 1)


def filtre(z, N=1000, graine=2026, seuil=0.5):
    rng = np.random.default_rng([graine, 1])
    c0 = np.where(np.arange(N) < N / 2, 2, -2)  # moitié-moitié
    x = np.stack([rng.normal(0, 1, N), c0 + rng.normal(0, 0.2, N)], 1)
    lnw = np.zeros(N)
    for zk, b in zip(z, BALISES):
        x = x + PAS + rng.normal(size=(N, 2)) * np.sqrt(np.diag(Q))  # bouger
        lnw -= 0.5 * (zk - np.hypot(*(x - b).T)) ** 2 / R  # peser
        w = np.exp(lnw - lnw.max())
        w /= w.sum()
        ne = 1 / np.sum(w**2)
        yield x, w, ne
        if ne < seuil * N:  # recopier
            x, lnw = x[recopier(w, rng.random())], np.zeros(N)


if __name__ == "__main__":
    print(*recopier(np.array([0.05, 0.4, 0.1, 0.05, 0.4]), 0.5) + 1)
    X, z = trajet()
    for k, (x, w, ne) in enumerate(filtre(z)):
        A = x[:, 1] > 0
        print(f"{k + 1:2d}  ne {ne:4.0f}  A {100 * w[A].sum():3.0f} %  a {w @ x[:, 0]:5.2f}  ({X[k, 0]:.2f})")
