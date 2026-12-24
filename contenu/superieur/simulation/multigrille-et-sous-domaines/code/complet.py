import numpy as np
from cycle import cycle, descendre, monter

def complet(b):  # part de la plus petite grille, puis remonte
    if len(b) == 3:
        return b / 4
    x = monter(monter(complet(descendre(descendre(b)))))
    for _ in range(3):
        x = cycle(x, b)
    return x

for cote in 32, 64, 128, 256:
    t = np.arange(cote + 1) / cote  # m
    x, y = t[None, :], t[:, None]
    T = 500 * x * (1 - x) * y * (1 - y) * np.exp(x)  # réponse choisie, °C
    f = 500 * np.exp(x) * (x * (x + 3) * y * (1 - y) + 2 * x * (1 - x))
    b = f / cote**2  # W par point
    b[[0, -1]] = b[:, [0, -1]] = 0
    grille = complet(b)
    for _ in range(12):
        grille = cycle(grille, b)  # système résolu à fond
    e, g = (abs(v - T).max() for v in (complet(b), grille))
    print(f"n = {(cote - 1) ** 2:6d}   {g:.5f} °C   {e / g:.1f}")
