"""Valeurs de référence du simulateur « trois-formules » : trois durées de chute, calculées en secondes puis en minutes.

Écrites dans src/lib/simulateurs/references/grandeurs-et-unites.json par : node scripts/verifier-code.mjs --ecrire
"""
import json
from math import sqrt

chutes = []
for h in (5, 20, 80):
    for unite in (1, 60):  # durée de l'unité de temps, en secondes
        g = 9.81 * unite**2  # m par (unité de temps) au carré
        bruts = [h / g, sqrt(h / g), sqrt(2 * h / g)]
        chutes.append({"h": h, "unite": unite, "bruts": bruts, "secondes": [b * unite for b in bruts]})
print(json.dumps({"chutes": chutes}, indent=1))
