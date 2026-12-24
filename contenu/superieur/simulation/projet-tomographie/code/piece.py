import numpy as np

# a, b, demi-axes (mm), inclinaison, signe : le métal, puis trois trous
PLAN = np.array([
    (0, 0, 16, 16, 0, 1), (-4, 3, 5, 5, 0, -1),
    (7, -8, 2, 2, 0, -1), (8, 6, 2, 2, 0, -1)], float)


def marge(a, b):  # distance au bord prévu le plus proche, en mm
    trous = [np.hypot(a - p, b - q) - r for p, q, r in PLAN[1:, :3]]
    return np.round(np.min([16 - np.hypot(a, b), *trous], axis=0), 9)


def fabriquer(rng, n, defaut=None, bord=(3, 99)):  # n pièces
    P = np.repeat(PLAN[None], n, axis=0)
    P[:, :, :2] += rng.uniform(-0.2, 0.2, (n, 4, 2))  # places
    P[:, :, 2:4] += rng.uniform(-0.1, 0.1, (n, 4, 1))  # rayons
    if defaut is None:
        return P
    c = rng.uniform(-16, 16, (200 * n, 2))
    m = marge(*c.T)
    D = np.zeros((n, 1, 6))
    D[:, 0, :2] = c[(m >= bord[0]) & (m < bord[1])][:n]
    D[:, 0, 2:4], D[:, 0, 5] = defaut, -1
    D[:, 0, 4] = rng.uniform(0, np.pi, n)
    return np.concatenate([P, D], axis=1)


if __name__ == "__main__":
    P = fabriquer(np.random.default_rng([2026, 0]), 3, (1, 1))
    for trou, bulle in zip(P[:, 1], P[:, 4]):
        print("trou  a {:.2f}  b {:.2f}  rayon {:.2f} mm".format(*trou))
        print("  bulle  a {:.2f}  b {:.2f}  rayon {:.0f} mm".format(*bulle))
