import numpy as np
from bord import marche, profils
from photo import photo

def cercle(x, y, q):  # Gauss-Newton : centre et rayon
    for _ in range(5):
        d = np.hypot(x - q[0], y - q[1])
        J = np.column_stack([(x - q[0]) / d, (y - q[1]) / d, np.ones_like(d)])
        q = q + np.linalg.lstsq(J, d - q[2], rcond=None)[0]
    return q, np.hypot(x - q[0], y - q[1]) - q[2]

def mesurer(im, n=360):  # diamètre en pixels, et résidus
    v, u = np.nonzero(im > im.max() / 2)
    c, R = (u.mean(), v.mean()), np.sqrt(len(u) / np.pi)
    angles, s = np.arange(n) * 2 * np.pi / n, np.arange(-8, 9)
    r = R + marche(profils(im, c, R, angles, s), s)[2]
    q, e = cercle(c[0] + r * np.cos(angles), c[1] + r * np.sin(angles), np.array([*c, R]))
    return 2 * q[2], e

if __name__ == "__main__":
    for graine in (2026, 2027, 2028):
        D, e = mesurer(photo(np.random.default_rng(graine), 20, flanc=0.05))
        print(f"{D:.3f} pixels   {D * 0.03795:.4f} mm   points : {e.std():.3f} pixel")
