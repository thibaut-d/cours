import numpy as np

SEUIL, k = 7.9, 0.5               # seuil choisi sur mille hivers sains
rng = np.random.default_rng(2026)
bruit = rng.standard_normal(160)  # un écart réduit par jour
for pente in (0.0, 0.01):         # ce que la dérive ajoute chaque jour
    froid, alarme = 0.0, "-"
    print(f"pente {pente:.2f}")
    for jour in range(1, 161):
        x = bruit[jour - 1] - pente * jour   # négatif : plus froid que prévu
        froid = max(0.0, froid - x - k)      # la somme ne descend pas sous 0
        if froid > SEUIL and alarme == "-":
            alarme = jour
        if jour % 40 == 0:
            print(f"  {jour} : {froid:.1f}")
    print(f"  > {SEUIL} : {alarme}")
