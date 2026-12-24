import numpy as np
from confirmer import juger
from juger import basse, haute, lot


def morte(y, k=14, reparer=False):  # une case qui ne compte plus rien
    y = y.copy()
    y[:, :, k] = (y[:, :, k - 1] + y[:, :, k + 1]) / 2 if reparer else 8
    return y


def vide(y, lampe):  # I₀ mesuré sans pièce, sur les 40 cases à la fois
    rng = np.random.default_rng([2026, len(y), 40])
    attendus = 40 * 20000 / 12
    vus = rng.poisson(np.round(lampe * attendus, 6), (len(y), 1, 1))
    return y + np.log(vus / attendus)


def essais():  # nom, défaut, options de juger
    b, pose = lot(6, 400, (1, 1)), 1.22  # pose : 1,22 fois plus longue
    return (
        ("bulle de 2 mm", b, {}),
        ("bulle de 1.5 mm", lot(7, 400, (0.75, 0.75)), {}),
        ("fissure 6 × 0.3 mm", lot(8, 400, (3, 0.15)), {}),
        ("bulle près du bord", lot(9, 400, (1, 1), bord=(1.2, 3)), {}),
        ("case morte", b, {"panne": morte}),
        ("case réparée", b, {"panne": lambda y: morte(y, 14, True)}),
        ("axe décalé, 0.25 mm", b, {"decale": 0.25}),
        ("axe décalé, 0.5 mm", b, {"decale": 0.5}),
        ("lampe à 82 %", b, {"lampe": 0.82}),
        ("  et I₀ mesuré", b, {
            "lampe": 0.82, "panne": lambda y: vide(y, 0.82)}),
        ("  et pose allongée", b, {
            "lampe": 0.82 * pose, "panne": lambda y: vide(y, 0.82 * pose)}),
    )


if __name__ == "__main__":
    print("sur 400 pièces        vus  fausses")
    for nom, avec, k in essais():
        f, v = juger(12, 20000, lot(5, 400), avec, **k)
        ok = basse(v, 400) >= 0.9 and haute(f, 400) <= 0.05
        print(f"{nom:20}{v:5d}{f:9d}  {'tient' if ok else 'échoue'}")
