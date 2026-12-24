import numpy as np
from fusion import P0, PORTE, R, SR, VEILLE
from tournee import BALISES, DEPART, SA, SD, SG, VOIE, deg, plie, tournee


def recopier(w, u):
    dents = (u + np.arange(len(w))) / len(w)
    return np.minimum(np.searchsorted(np.cumsum(w), dents), len(w) - 1)


def filtre(roues, gyro, Z, vus, N=1000, graine=2026):
    rng = np.random.default_rng([graine, 1])
    # même départ que l'EKF
    p = np.r_[DEPART, 0] + rng.normal(size=(N, 4)) * np.sqrt(np.diag(P0))
    w, suite = np.full(N, 1 / N), []
    for r, g, z, vu in zip(roues, gyro, Z, vus):
        glisse = abs((r[1] - r[0]) / VOIE - g + w @ p[:, 3]) > VEILLE
        s = r.mean() + (0.3 if glisse else SR) * rng.normal(size=N)  # bouger
        tour = g - p[:, 3] + SG * rng.normal(size=N)
        c = p[:, 2] + tour / 2
        biais = 0.02 * deg * rng.normal(size=N)
        p = p + np.stack([s * np.cos(c), s * np.sin(c), tour, biais], 1)
        lnw = np.log(w + 1e-300)
        for b, (d, a) in zip(BALISES[vu], z[vu]):  # peser
            ex, ey = (b - p[:, :2]).T
            tourne = plie(a - np.arctan2(ey, ex) + p[:, 2])
            nu = np.stack([d - np.hypot(ex, ey), tourne], 1)
            m = w @ nu
            S = (nu - m).T @ (w[:, None] * (nu - m)) + R
            if m @ np.linalg.solve(S, m) < PORTE:  # même porte que l'EKF
                lnw -= 0.5 * ((nu / [SD, SA]) ** 2).sum(1)
        w = np.exp(lnw - lnw.max())
        w /= w.sum()
        m = w @ p
        suite.append((m, (p - m).T @ (w[:, None] * (p - m)), 1 / np.sum(w**2)))
        if suite[-1][2] < N / 2:  # recopier
            p, w = p[recopier(w, rng.random())], np.full(N, 1 / N)
    return [np.array(q) for q in zip(*suite)]


if __name__ == "__main__":
    _, *releves = tournee()
    x, P, ne = filtre(*releves)
    for k in (0, 9, 17, 24, 59):
        m = 1.96 * np.sqrt(np.diag(P[k]))
        print(f"{k + 1:2d} s  x {x[k, 0]:5.2f} ± {m[0]:.2f}  y {x[k, 1]:5.2f} ± {m[1]:.2f} m",
              f" ne {ne[k]:4.0f}")
