import numpy as np
from bilan import bilan
from tirages import erreurs

rng = np.random.default_rng(2026)
n = 1_000_000
print("sur 10 000 trous :    mauvais acceptés   bons refusés   en doute")
for nom, h, pente in (("tel quel", 0.5, 1), ("calé", 0.05, 0.1)):
    U = 2 * np.linalg.norm(list(bilan(h, pente).values()))
    D = rng.normal(0, 20, n)  # vrai écart à 20 mm, en µm
    lu = D + erreurs(rng, h, pente, n)
    bon = abs(D) <= 50
    for regle, g in (("sans garde", 0), ("avec garde", U)):
        oui, non = abs(lu) <= 50 - g, abs(lu) > 50 + g
        c = [1e4 * np.mean(q) for q in (oui & ~bon, non & bon, ~oui & ~non)]
        print(f"{nom:9}{regle:11}", *(f"{q:14.0f}" for q in c))
