import numpy as np
from scipy.ndimage import map_coordinates
from scipy.special import ndtr
from photo import photo

def profils(im, c, R, angles, s):  # gris le long des rayons, par spline cubique
    r = R + s
    ou = [c[1] + np.outer(np.sin(angles), r), c[0] + np.outer(np.cos(angles), r)]
    return map_coordinates(im, ou, order=3)

def marche(p, s):  # Gauss-Newton : noir, saut, place du bord, largeur
    q = np.array([p.min(1), np.ptp(p, 1), 0 * p[:, 0], 0 * p[:, 0] + 1])
    for _ in range(8):
        z = (s - q[2][:, None]) / q[3][:, None]
        pente = q[1][:, None] * np.exp(-z * z / 2) / np.sqrt(2 * np.pi) / q[3][:, None]
        haut = ndtr(-z)  # de 1, dans le trou, à 0
        J = np.stack([0 * z + 1, haut, pente, pente * z], 2)
        ecart = p - q[0][:, None] - q[1][:, None] * haut
        q += np.linalg.solve(J.mT @ J, J.mT @ ecart[:, :, None])[:, :, 0].T
        q[2:] = np.clip(q[2:], [[-5], [0.5]], [[5], [3]])  # garde-fou
    return q

if __name__ == "__main__":
    im = photo(np.random.default_rng(2026), 20, flanc=0.05)
    s = np.arange(-8, 9)
    p = profils(im, (319.5, 319.5), 264, np.zeros(1), s)
    print("gris :", *p[0].round().astype(int))
    print("noir, saut, place, largeur :", *marche(p, s)[:, 0].round(2))
