import numpy as np
from cercle import mesurer
from etalonner import echelle
from photo import photo

def essai(rng, main, geste, pente):  # 10 pièces, 3 personnes, 3 poses
    e, _ = echelle(rng, geste, pente)
    D, flanc = rng.normal(20, 0.02, 10), rng.uniform(0, 0.1, 10)
    Z = 300 + rng.uniform(-main, main, 3)  # chacun a sa façon d’appuyer
    lu = np.zeros((10, 3, 3))
    for i, j, k in np.ndindex(lu.shape):
        a = np.tan(np.radians(rng.uniform(-pente, pente, 2)))
        p = dict(Z=Z[j] + rng.uniform(-geste, geste), pose=(*rng.uniform(-1, 1, 2), *a))
        lu[i, j, k] = 1000 * (e * mesurer(photo(rng, D[i], flanc=flanc[i], **p))[0] - 20)
    return lu, 1000 * (D - 20)

def composantes(x):  # répétition, personne, couple, en µm²
    m, mi, mj = x.mean(2), x.mean((1, 2)), x.mean((0, 2))
    Mr = x.var(2, ddof=1).mean()
    Mpo = 3 * np.sum((m - mi[:, None] - mj + x.mean()) ** 2) / 18
    Mo = 30 * mj.var(ddof=1)
    return Mr, (Mo - Mpo) / 30, (Mpo - Mr) / 3

if __name__ == "__main__":
    for nom, reglage in (("tel quel", (0, 0.5, 1)), ("calé", (0.03, 0.02, 0.1))):
        x, D = essai(np.random.default_rng(2026), *reglage)
        v = composantes(x)
        s = np.sqrt(sum(max(c, 0) for c in v))
        print(f"{nom:9} r, O, PO :", *(f"{c:7.2f}" for c in v), "µm²")
        print(f"   mesure : {s:.2f} µm   part de la tolérance : {6 * s:.0f} %   "
              f"écart moyen au vrai : {np.mean(x.mean((1, 2)) - D):z.1f} µm")
