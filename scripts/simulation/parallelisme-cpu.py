"""Valeurs de référence de la leçon « Parallélisme sur processeur ».

Écrites dans src/lib/simulateurs/references/parallelisme-cpu.json par :
node scripts/verifier-code.mjs --ecrire parallelisme-cpu
Autre chemin que celui des programmes et du simulateur : fractions exactes, entrelacements énumérés par permutations,
file d'attente simulée milliseconde par milliseconde. Aucun temps mesuré ici.
"""
import json
from fractions import Fraction as F
from itertools import permutations

COEURS = (2, 8, 100, 1000)

# Loi d'Amdahl, en construisant la durée : 100 s dont `p` % séquentielles.
amdahl = []
for p in (0, 1, 5, 10, 25):
    for c in COEURS:
        total = F(p) + F(100 - p, c)
        amdahl.append({"part": p, "coeurs": c, "duree": round(float(total), 4), "gain": round(float(100 / total), 4)})
huit_pour_trois = (F(1, 3) - F(1, 8)) / (1 - F(1, 8))  # part séquentielle qui donnerait 3 avec 8 cœurs

# Gustafson : 100 s sur 8 cœurs, dont 10 s séquentielles.
gustafson = {"un_coeur": 10 + 8 * 90, "gain": round(float(F(10 + 8 * 90, 100)), 2)}

# Course : tous les ordres possibles de lire, ajouter, écrire pour deux threads.
ordres = {"".join(o) for o in permutations("AAABBB")}
fins = {1: 0, 2: 0}
for o in ordres:
    ecrit = {t: [i for i, x in enumerate(o) if x == t][2] for t in "AB"}
    lu = {t: o.index(t) for t in "AB"}
    fins[2 if ecrit["A"] < lu["B"] or ecrit["B"] < lu["A"] else 1] += 1


# File d'attente, milliseconde par milliseconde, 4 threads.
def file(durees, c=4):
    attente, reste, occupe = list(durees), [0] * c, 0
    while attente or any(reste):
        for k in range(c):
            if reste[k] == 0 and attente:
                reste[k] = attente.pop(0)
        reste = [max(0, x - 1) for x in reste]
        occupe += 1
    return occupe


zones = list(range(1, 17))
print(json.dumps({
    "amdahl": amdahl, "part_pour_3_sur_8": round(float(huit_pour_trois), 3), "gustafson": gustafson,
    "course": {"ordres": len(ordres), "justes": fins[2], "faux": fins[1]},
    "file": {"total": sum(zones), "paquets": max(sum(zones[4 * k:4 * k + 4]) for k in range(4)), "ordre": file(zones), "longues": file(zones[::-1])},
}, indent=1))
