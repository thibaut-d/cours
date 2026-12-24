import numpy as np
from tournee import BALISES, DEPART, SA, SD, VOIE, deg, plie, tournee


def avancer(x, s, tour):
    c = x[2] + tour / 2  # cap au milieu du pas
    return x + np.array([s * np.cos(c), s * np.sin(c), tour])


def attendu(x):
    """Pour chaque balise : distance et direction attendues, et leurs pentes H."""
    ex, ey = (BALISES - x[:2]).T
    d, un = np.hypot(ex, ey), np.ones(4)
    h = np.stack([d, np.arctan2(ey, ex) - x[2]], 1)
    H = np.array([[-ex / d, -ey / d, 0 * un], [ey / d**2, -ex / d**2, -un]])
    return h, H.transpose(2, 0, 1)


def ecart(z, h):
    return np.stack([z[:, 0] - h[:, 0], plie(z[:, 1] - h[:, 1])], 1)


def moindres_carres(z, vu, x):
    for _ in range(8):  # Gauss-Newton
        h, H = attendu(x)
        A = (H / [[SD], [SA]])[vu].reshape(-1, 3)
        b = (ecart(z, h) / [SD, SA])[vu].ravel()
        x = x + np.linalg.lstsq(A, b, rcond=None)[0]
    return x


if __name__ == "__main__":
    _, roues, gyro, Z, vus = tournee()
    a = b = DEPART
    for r, g in zip(roues, gyro):
        a = avancer(a, r.mean(), (r[1] - r[0]) / VOIE)
        b = avancer(b, r.mean(), g)
    c = moindres_carres(Z[-1], vus[-1], b)
    for x in (a, b, c):
        print(f"x {x[0]:z6.2f} m   y {x[1]:z6.2f} m   cap {plie(x[2]) / deg:z4.0f}°")
