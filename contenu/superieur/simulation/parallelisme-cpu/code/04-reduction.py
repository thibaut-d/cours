import math
import numpy as np

n = 1_000_000                   # temperatures entre 0 et 20 °C
T = 20 * np.random.default_rng(2026).random(n)


def en_serie(x):                # additionne un par un, dans l'ordre
    return np.cumsum(x)[-1]


for c in [1, 2, 4, 8]:          # c morceaux, un sous-total chacun
    sous_totaux = [en_serie(b) for b in np.array_split(T, c)]
    print(c, f"{en_serie(np.array(sous_totaux)):.9f}")
print("fsum", f"{math.fsum(T):.9f}")
