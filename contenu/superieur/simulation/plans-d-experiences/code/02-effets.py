from itertools import product
import numpy as np
from scipy.stats import t

x1, x2, x3, x4 = np.array([ligne[::-1] for ligne in product((-1, 1), repeat=4)]).T
h = np.array([56, 72, 105, 64, 65, 76, 114, 68, 53, 79, 118, 58, 60, 85, 123, 62])  # mm
milieu = np.array([[103, 105, 104], [95, 97, 99]])  # un jour par ligne
s = np.sqrt(milieu.var(axis=1, ddof=1).mean())
erreur = 2 * s / np.sqrt(16)
marge, large = (t.ppf(1 - 0.025 / n, 4) * erreur for n in (1, 14))
print(f"s = {s:.2f} mm   ± {marge:.1f} mm   ± {large:.1f} mm")
x5, x6 = x1 * x2 * x3, x2 * x3 * x4
colonnes = {"x1": x1, "x2": x2, "x3": x3, "x4": x4, "x5": x5, "x6": x6,
            "x1x2": x1 * x2, "x1x3": x1 * x3, "x1x4": x1 * x4, "x1x5": x1 * x5, "x1x6": x1 * x6,
            "x2x4": x2 * x4, "x2x6": x2 * x6, "x1x3x4": x1 * x3 * x4, "jour": x1 * x2 * x4}
for nom, c in colonnes.items():
    effet = h[c == 1].mean() - h[c == -1].mean()
    signe = "**" if abs(effet) > large else "*" if abs(effet) > marge else ""
    print(f"{nom:7s}{effet:7.2f} {signe}".rstrip())
