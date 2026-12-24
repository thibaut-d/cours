import numpy as np
from scipy.special import ndtr  # aire sous la cloche

PIXEL, ZI = 0.00345, 27.36  # mm ; ZI : la vraie valeur, que la mesure ignore
FLOU = np.sqrt(1 + 1 / 12)  # objectif : 1 pixel ; largeur du pixel : 1/12

def gris(u, v, D, Z=300, pose=(0, 0, 0, 0), flanc=0, lumiere=1):  # électrons
    X, Y, a, b = pose  # centre en mm, pentes de la pièce
    k = (1 + 0.002 * (u**2 + v**2) / 1596**2) * PIXEL / ZI  # distorsion
    x, y = u * k, v * k
    def dedans(X, Y, Z):  # pixels jusqu’au bord, > 0 dans le trou
        t = (Z - a * X - b * Y) / (1 - a * x - b * y)  # rayon et plan se coupent
        r = np.sqrt((t * x - X) ** 2 + (t * y - Y) ** 2 + (t - Z) ** 2)
        return (D / 2 - r) * ZI / PIXEL / Z
    loin, pres = dedans(X, Y, Z), dedans(X + a, Y + b, Z - 1)  # épaisseur : 1 mm
    trou, paroi = ndtr(np.minimum(loin, pres) / FLOU), ndtr(pres / FLOU)
    return 7000 * lumiere * (0.02 + 0.98 * ((1 - flanc) * trou + flanc * paroi))

def photo(rng, D, n=640, **k):
    v, u = np.mgrid[:n, :n] - (n - 1) / 2
    r = np.hypot(u, v)
    e = np.where(r < 264, gris(0, 0, D, **k), gris(9e3, 0, D, **k))
    bord = np.abs(r - 264) < 50  # ailleurs, le gris est uni
    e[bord] = gris(u[bord], v[bord], D, **k)
    e += np.sqrt(e + 5**2) * rng.normal(size=e.shape)  # photons et lecture
    return np.round(np.clip(e, 0, 10000) * 255 / 10000)

if __name__ == "__main__":
    im = photo(np.random.default_rng(2026), 20, flanc=0.05)
    print("ligne 320, colonnes 578 à 588 :", *im[320, 578:589].astype(int))
