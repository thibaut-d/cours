import numpy as np
from cercle import mesurer
from photo import photo

def pose(rng, h, pente=1):  # hauteur à ± h mm, centre à ± 1 mm, pente à ± 1°
    a = np.tan(np.radians(rng.uniform(-pente, pente, 2)))
    return dict(Z=300 + rng.uniform(-h, h), pose=(*rng.uniform(-1, 1, 2), *a))

def echelle(rng, h, pente=1, n=10):  # la bague : 19,996 mm sur le certificat
    lus = [mesurer(photo(rng, 19.9965, flanc=0.03, **pose(rng, h, pente)))[0] for _ in range(n)]
    return 19.996 / np.mean(lus), np.std(lus, ddof=1)

if __name__ == "__main__":
    for nom, h, pente in (("tel quel", 0.5, 1), ("calé", 0.05, 0.1)):
        rng = np.random.default_rng(2026)
        e, s = echelle(rng, h, pente)
        print(f"{nom} : bague {19.996 / e:.2f} pixels   échelle {e:.5f} mm par pixel   "
              f"écart type d’une pose {1000 * s * e:.1f} µm")
        for D in (19.98, 20.00, 20.03):
            lu = mesurer(photo(rng, D, flanc=0.06, **pose(rng, h, pente)))[0]
            print(f"   vrai {D:.3f}   théorie {lu * 0.03795:.3f}   étalonné {lu * e:.3f} mm")
