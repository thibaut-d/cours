"""Valeurs de référence de la leçon « Calcul distribué et MPI ».

Écrites dans src/lib/simulateurs/references/calcul-distribue-mpi.json par :
node scripts/verifier-code.mjs --ecrire calcul-distribue-mpi
Autre chemin que celui des programmes et du simulateur : bords comptés nœud par nœud, fractions exactes, arbre joué message par
message, ordres de Send et Recv explorés un par un, pannes tirées au hasard. Aucun temps mesuré ici : la latence et le débit du
réseau sont ceux que publie l'université d'État de l'Ohio, la durée d'un nœud est celle de « Parallélisme sur processeur ».
"""
import json
from fractions import Fraction as F
from itertools import product

import numpy as np

LATENCE, DEBIT = F(115, 100), 12300          # µs ; octets par µs


# Nombres reçus par un morceau du milieu : on compte les nœuds voisins qui appartiennent à un autre.
def recus(m, nx, ny):
    qui = np.add.outer(np.arange(m) * ny // m * nx, np.arange(m) * nx // m)
    k = ny // 2 * nx + nx // 2
    a = np.pad(qui, 1, constant_values=-1)
    moi = a[1:-1, 1:-1] == k
    n, voisins = 0, 0
    for v in (a[:-2, 1:-1], a[2:, 1:-1], a[1:-1, :-2], a[1:-1, 2:]):
        dehors = moi & (v != k) & (v >= 0)
        n, voisins = n + int(dehors.sum()), voisins + int(dehors.any())
    return n, voisins, int(moi.sum())


modele = []
for m in (1000, 10000):
    for q in (2, 4, 8, 16):
        for bandes in (True, False):
            # compté sur une plaque de 256 nœuds par côté, puis agrandi : un bord grandit comme m, un morceau comme m².
            n, voisins, noeuds = recus(256, 1 if bandes else q, q * q if bandes else q)
            n, noeuds = F(n * m, 256), F(noeuds * m * m, 256 * 256)
            calcul = noeuds * (F(39, 100000) if 16 * noeuds <= 24 * 10**6 else F(11, 10000))
            echange = voisins * LATENCE + 8 * n / DEBIT
            modele.append({"cote": m, "p": q * q, "bandes": bandes, "voisins": voisins, "nombres": float(n), "calcul": round(float(calcul), 7),
                           "echange": round(float(echange), 6), "part": round(float(100 * echange / (calcul + echange)), 3)})

# Quand les blocs gagnent-ils ? Plus petite plaque, en nœuds par côté, essayée taille par taille.
seuils = {}
for q in (4, 8, 16):
    m = 1
    while 2 * (LATENCE + F(8 * m, DEBIT)) <= 4 * (LATENCE + F(8 * m, DEBIT * q)):
        m += 1
    seuils[str(q * q)] = m


# Côté d'un bloc (un cœur, quatre voisins) sous lequel les échanges prennent plus que cette part du pas.
# coeurs : combien de fois le calcul va plus vite ; latences : 4 si les échanges se suivent, 1 si elles se superposent tout à fait.
def cote(part, coeurs=1, latences=4):
    n, echange = 1, lambda n: latences * LATENCE + F(32 * n, DEBIT)
    while echange(n) > part * (F(39, 100000) * n * n / coeurs + echange(n)):
        n += 1
    return n


# La plaque géante : 100 000 nœuds par côté, 8 bandes.
m = 100000
geante = {"go": 16 * m * m // 10**9, "go_par_machine": 16 * m * m // 8 // 10**9, "calcul_s": round(float(F(m * m, 8) * F(11, 10**10)), 4),
          "echange_us": round(float(2 * (LATENCE + F(8 * m, DEBIT))), 2)}


# Arbre : à chaque tour, chaque processus qui sait prévient un processus qui ne sait pas.
def tours(p):
    savent, t = 1, 0
    while savent < p:
        savent, t = min(p, 2 * savent), t + 1
    return t


# Blocage : tous les ordres possibles des deux processus, sans mise de côté.
def bloque(a, b):
    a, b = list(a), list(b)
    while a and b and a[0] != b[0]:
        a.pop(0), b.pop(0)
    return bool(a or b)


ordres = {f"{a}{b}": bloque(a, b) for a, b in product(("SR", "RS"), repeat=2)}

# Young : 1 000 machines, une panne tous les dix ans chacune, 10 minutes d'écriture. Heures.
M, C = 10 * 8760 / 1000, 1 / 6
essais = np.arange(0.05, 48, 0.001)
perte = C / essais + essais / (2 * M)


# Le même calcul avec des pannes tirées au hasard : part du temps qui n'a pas fait avancer le calcul.
def pannes(t, travail=200000.0, graine=2026):
    alea = np.random.default_rng(graine)
    ecoule, reste = 0.0, int(travail / t)
    while reste > 0:
        x = -M * np.log1p(-alea.random())            # temps avant la prochaine panne
        faits = min(reste, int(x // (t + C)))
        reste -= faits
        ecoule += faits * (t + C) if reste == 0 else x
    return 1 - int(travail / t) * t / ecoule


essais_g = np.arange(0.05, 48, 0.001)                  # la plaque géante : 8 machines, écriture de 10 s
young = {"geante": round(float(essais_g[(10 / 3600 / essais_g + essais_g / (2 * 10950)).argmin()]), 1), "M": round(M, 2), "meilleur": round(float(essais[perte.argmin()]), 1),
         "pertes": {str(t): round(float(100 * (C / t + t / (2 * M))), 1) for t in (1, 5.4, 24)},
         "pannes_au_hasard": {str(t): int(round(100 * pannes(t))) for t in (1, 5.4, 24)}}


# Même plaque, 10 000 nœuds par côté, de plus en plus de blocs : calcul et échange, en µs.
echelle = {str(q * q): [round(float(F(10000, q) ** 2 * F(39, 100000)), 1), round(float(4 * (LATENCE + 8 * F(10000, q) / DEBIT)), 1)] for q in (32, 64, 128, 256)}


# Recouvrement au mieux : on avance l'horloge jusqu'à ce que l'échange ET l'intérieur soient finis, puis on fait les deux rangées du bord.
def recouvre(p):
    rangee, rangees = F(39, 100), F(1000, p)
    echange = 2 * (LATENCE + F(8000, DEBIT))
    fin = echange if echange > (rangees - 2) * rangee else (rangees - 2) * rangee
    return [round(float(echange + rangees * rangee), 1), round(float(fin + 2 * rangee), 1)]


# Un processus deux fois plus lent : parts données une à une à celui qui finira le premier.
def partage(vitesses, parts=8, grains=4000):
    fin = [F(0)] * len(vitesses)
    for _ in range(grains):
        i = min(range(len(fin)), key=lambda j: fin[j] + 1 / vitesses[j])
        fin[i] += 1 / vitesses[i]
    return round(float(max(fin) * parts / grains), 2)


lent = {"egal": 2, "adapte": partage([F(1)] * 7 + [F(1, 2)])}

print(json.dumps({"modele": modele, "seuils": seuils, "cotes": {"moitie": cote(F(1, 2)), "dixieme": cote(F(1, 10)),
                  "huit_coeurs": [cote(F(1, 10), F(59, 10)), cote(F(1, 2), F(59, 10))], "ensemble": [cote(F(1, 10), latences=1), cote(F(1, 2), latences=1)]}, "geante": geante,
                  "tours": {str(p): tours(p) for p in (2, 4, 8, 1000, 1024, 100000)}, "bloque": ordres, "young": young,
                  "echelle": echelle, "recouvre": {str(p): recouvre(p) for p in (64, 256)}, "lent": lent}, indent=1))
