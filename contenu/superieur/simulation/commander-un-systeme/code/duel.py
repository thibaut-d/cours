import numpy as np
from boucle import TS, boucle
from pid import pid
t = np.arange(864)[:, None] * TS  # trois jours
debuts = np.repeat(range(24, 48, 2), 40)  # douze débuts du froid, 40 tirages
dehors = 5 + 3 * np.cos(2 * np.pi * (t - 15) / 24) - 8 * np.clip((t - debuts) / 12, 0, 1)
bruit = np.tile(0.2 * np.random.default_rng(2026).standard_normal((40, 864)).T, 12)
def relais(h):
    marche = [0]
    def loi(e):
        marche[0] = np.where(abs(e) > h, e > 0, marche[0])
        return 1200 * marche[0]
    return loi
LOIS = {"600 W": lambda: lambda e: 600 + 0 * e, "0/1200": lambda: relais(1), "P": lambda: pid(130),
        "PI": lambda: pid(130, 60), "PID": lambda: pid(130, 60, 1)}
for nom, loi in LOIS.items():
    for n in (1, 2):
        air = boucle(n, dehors, loi(), bruit)
        ecart = np.sqrt((air**2).mean(axis=0)).mean()  # écart typique
        print(f"{nom:6s} {n} : {100 * (abs(air) > 1).mean():4.1f} %, {ecart:.2f} °C, {abs(air).max():.1f} °C")
