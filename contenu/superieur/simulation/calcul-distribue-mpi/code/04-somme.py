from itertools import accumulate
from math import fsum

valeurs = [1 / i for i in range(1, 100001)]


def somme(liste):                            # une addition après l'autre, dans l'ordre
    *_, total = accumulate(liste)
    return total


def reunir(liste):                           # l'arbre : deux par deux, jusqu'au total
    while len(liste) > 1:
        liste = [a + b for a, b in zip(liste[::2], liste[1::2])]
    return liste[0]


for p in (1, 2, 4, 8):
    n = len(valeurs) // p
    print(p, f"{reunir([somme(valeurs[k * n:(k + 1) * n]) for k in range(p)]):.15f}")
print("vrai", f"{fsum(valeurs):.15f}")
