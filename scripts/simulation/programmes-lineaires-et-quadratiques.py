"""Valeurs de référence de la leçon « Programmes linéaires et quadratiques ».

Écrites dans src/lib/simulateurs/references/programmes-lineaires-et-quadratiques.json par :
node scripts/verifier-code.mjs --ecrire programmes-lineaires-et-quadratiques
Atelier inventé : x chaises, y tables, z étagères par semaine ; scie 60 h, cabine 80 h ; gains 90, 115, 105 € par pièce.
Le simplexe est refait en fractions exactes, sans SciPy ; linprog sert de second avis.
"""
import json
from fractions import Fraction as F
from itertools import combinations
from math import comb

import numpy as np
from scipy.optimize import linprog, minimize

HEURES, LIMITES, GAINS = [[2, 3, 1], [4, 2, 4]], [60, 80], [90, 115, 105]
A, b, c = np.array(HEURES, float), np.array(LIMITES, float), np.array(GAINS, float)
l = lambda v, n=2: [round(float(x), n) + 0.0 for x in v]


def simplexe(lignes, droite, gains, bland=False):
    """Tableau en fractions. Entre : plus grand gain net (ou plus petit numéro) ; sort : plus petit rapport, puis plus petit numéro."""
    m, n = len(lignes), len(gains)
    T = [[F(v) for v in lignes[i]] + [F(int(i == j)) for j in range(m)] + [F(droite[i])] for i in range(m)]
    net, base = [F(v) for v in gains] + [F(0)] * (m + 1), list(range(n, n + m))
    suite, valeurs = [sorted(base)], [F(0)]
    while True:
        candidats = [j for j in range(n + m) if net[j] > 0]
        if not candidats:
            return "optimum", suite, valeurs, net
        j = candidats[0] if bland else max(candidats, key=lambda k: (net[k], -k))
        rapports = [(T[i][-1] / T[i][j], base[i], i) for i in range(m) if T[i][j] > 0]
        if not rapports:
            return "sans borne", suite, valeurs, net
        i = min(rapports)[2]
        pivot = T[i][j]
        T[i] = [v / pivot for v in T[i]]
        for k in range(m):
            if k != i and T[k][j]:
                q = T[k][j]
                T[k] = [u - q * v for u, v in zip(T[k], T[i])]
        q = net[j]
        net, base[i] = [u - q * v for u, v in zip(net, T[i])], j
        valeurs.append(-net[-1])
        if sorted(base) in suite and valeurs[-1] == valeurs[-2]:
            return "cycle", suite + [sorted(base)], valeurs, net
        suite.append(sorted(base))


def compter(lignes, droite, gains, bland=False):
    """Nombre de pas de `simplexe`, mêmes règles : tableau réduit, en entiers exacts (pivots sans fraction)."""
    n = len(gains)
    T = np.array([[*l, d] for l, d in zip(lignes, droite)] + [[-g for g in gains] + [0]])  # entiers de 64 bits, puis sans limite de taille
    hors, base, avant, pas = list(range(n)), list(range(n, n + len(droite))), 1, 0
    while True:
        if T.dtype != object and abs(T).max() > 2**30:
            T = T.astype(object)
        cout = T[-1].tolist()
        entrent = [k for k in range(n) if cout[k] < 0]
        if not entrent:
            return pas
        j = min(entrent, key=lambda k: hors[k] if bland else (cout[k], hors[k]))
        i = min((F(u, v), base[k], k) for k, (u, v) in enumerate(zip(T[:-1, -1].tolist(), T[:-1, j].tolist())) if v > 0)[2]
        pivot, ligne, colonne = int(T[i, j]), T[i].copy(), T[:, j].copy()
        T = (pivot * T - np.outer(colonne, ligne)) // avant  # division exacte
        T[i], T[:, j] = ligne, -colonne
        T[i, j], avant, pas = avant, pivot, pas + 1
        hors[j], base[i] = base[i], hors[j]


# Simulateur : chaises et tables, avec linprog.
simulateur = []
for table in (45, 115, 130, 135, 160):
    for scie in (40, 60, 90, 0):
        for cabine in (80, 0):
            gardees = [(h, v) for h, v in (([2, 3], scie), ([4, 2], cabine)) if v]  # 0 : sans limite
            r = linprog([-90, -table], [h for h, _ in gardees] or None, [v for _, v in gardees] or None)
            simulateur.append(dict(t=table, s=scie, c=cabine, statut=int(r.status), gain=None if r.status else round(-r.fun, 3)))

# Le simplexe à la main, et les deux règles d’entrée.
pas = {}
for nom, regle in (("grand", False), ("bland", True)):
    _, suite, valeurs, net = simplexe(HEURES, LIMITES, GAINS, regle)
    pas[nom] = dict(bases=suite, gains=[int(v) for v in valeurs], net=[int(v) for v in net[:5]])

# Sommets : croiser trois limites sur cinq.
G, h = np.vstack([A, -np.eye(3)]), np.r_[b, 0, 0, 0]
coins = []
for trio in combinations(range(5), 3):
    if abs(np.linalg.det(G[list(trio)])) > 1e-9:
        p = np.linalg.solve(G[list(trio)], h[list(trio)])
        if min(h - G @ p) > -1e-9:
            coins.append([*l(p, 1), round(float(c @ p))])
sommets = dict(essais=comb(5, 3), permis=sorted(coins), grand=comb(30, 20))


def lineaire(scie=60, cabine=80, gains=GAINS):
    r = linprog(-np.array(gains, float), A, [scie, cabine])
    return [*l(r.x, 2), round(-r.fun, 1)], l(-r.ineqlin.marginals, 3)


prix = dict(base=lineaire(), courbe=[[s, *lineaire(s)] for s in (10, 19, 21, 61, 119, 121, 130)], cabine=[[k, *lineaire(60, k)] for k in (39, 41, 81, 239, 241)],
            table=[[g, lineaire(gains=[90, g, 105])[0][:3]] for g in (52, 53, 314, 316)], chaise=[[g, lineaire(gains=[g, 115, 105])[0][:3]] for g in (129, 131)],
            statuts=[int(linprog(-c, A, b, bounds=[(0, None), (30, None), (0, None)]).status), int(linprog(-c).status)])
# Trois contrôles d’une réponse : permis, prix qui couvrent, totaux égaux ; la bonne, puis celle qui oublie les étagères.
controles = []
for plan, mu in (((0, 16, 12), (25, 20)), ((15, 10, 0), (35, 5))):
    controles.append([bool(min(b - A @ plan) > -1e-9), bool(min(np.array(mu) @ A - c) > -1e-9), bool(abs(b @ mu - c @ plan) < 1e-6)])

# Cyclage (exemple de Beale) et pire cas (Klee et Minty), en fractions exactes.
beale = [[F(1, 4), -60, -F(1, 25), 9], [F(1, 2), -90, -F(1, 50), 3], [0, 0, 1, 0]]
cycle = {}
for nom, regle in (("grand", False), ("bland", True)):
    fin, suite, valeurs, _ = simplexe(beale, [0, 0, 1], [F(3, 4), -150, F(1, 50), -6], regle)
    cycle[nom] = [fin, len(suite) - 1, [str(v) for v in valeurs]]
klee = []
for n in range(2, 11):
    cube = [[2 ** (i - j + 1) if j < i else int(i == j) for j in range(n)] for i in range(n)]
    donnees = cube, [5 ** (i + 1) for i in range(n)], [2 ** (n - 1 - j) for j in range(n)]
    klee.append([n, *[compter(*donnees, r) for r in (False, True)]])
    assert n > 6 or klee[-1][1:] == [len(simplexe(*donnees, r)[1]) - 1 for r in (False, True)]
# 1 001 programmes par taille : médiane, minimum, maximum ; les premiers sont recomptés avec le tableau en fractions.
# Dernière ligne : un second tirage, avec la graine suivante, pour voir si la médiane bouge.
hasard = []
for n, tirage in zip((10, 20, 30, 30), [np.random.default_rng(2026)] * 3 + [np.random.default_rng(2027)]):
    compte = []
    for essai in range(1001):
        donnees = tirage.integers(1, 10, (n, n)).tolist(), tirage.integers(50, 101, n).tolist(), tirage.integers(1, 10, n).tolist()
        compte.append(compter(*donnees))
        assert essai > 4 or compte[-1] == len(simplexe(*donnees)[1]) - 1
    compte.sort()
    hasard.append([n, compte[500], compte[0], compte[-1]])


# Point intérieur, chaises et tables : quatre marges.
def chemin(w, gains, p=(10.0, 10.0)):
    M, d0, p, g0 = np.array([[2, 3], [4, 2], [-1, 0], [0, -1.0]]), np.array([60, 80, 0, 0.0]), np.array(p), np.array(gains, float)
    for _ in range(60):
        m = d0 - M @ p
        d = np.linalg.solve(w * M.T @ np.diag(1 / m**2) @ M, g0 - w * M.T @ (1 / m))
        while min(d0 - M @ (p + d)) <= 0:
            d = d / 2
        p = p + d
    m = d0 - M @ p
    return [*l(p, 2), round(float(g0 @ p), 1), *l(w / m[:2], 1), round(float(d0 @ (w / m) - g0 @ p), 3)]


interieur = dict(chemin=[[w, *chemin(w, (90, 115))] for w in (200, 100, 10, 1, 0.1)], egalite=chemin(0.01, (90, 135))[:2])
newton = []
for w in (200, 100):
    m = np.array([10, 20, 10, 10.0])
    M = np.array([[2, 3], [4, 2], [-1, 0], [0, -1.0]])
    pente, H = -np.array([90, 115.0]) + w * M.T @ (1 / m), w * M.T @ np.diag(1 / m**2) @ M
    d = np.linalg.solve(H, -pente)
    newton.append(dict(w=w, pente=l(pente, 1), H=[l(k, 1) for k in H], d=l(d, 2), arrivee=l(10 + d, 2), marges=l(m - M @ d, 2)))


# Programme quadratique : chaque pièce de plus baisse de k € le gain de ses semblables ; m, effet croisé chaises-tables.
def quadratique(H, gains, heures, depart):
    g0, K = np.array(gains, float), np.array(heures, float)
    r = minimize(lambda p: p @ H @ p / 2 - g0 @ p, depart, jac=lambda p: H @ p - g0, method="SLSQP", bounds=[(0, None)] * len(gains),
                 constraints=dict(type="ineq", fun=lambda p: b - K @ p, jac=lambda p: -K), options=dict(ftol=1e-12))
    return [l(r.x, 2), round(-float(r.fun), 2), l(r.multipliers, 3)]


deux = [[2, 3], [4, 2]]
cuvette = dict(deux=[[k, *quadratique(2 * k * np.eye(2), (90, 115), deux, (1, 1))] for k in (0.5, 2, 5)],
               trois=[[k, *quadratique(2 * k * np.eye(3), GAINS, HEURES, (1, 1, 1))] for k in (0.5, 1.2, 1.3, 2)],
               propres=[[m, *l(np.linalg.eigvalsh([[4, m], [m, 4]]), 1)] for m in (2, 4, 6)],
               locaux=[[d, *quadratique(np.array([[4, 6], [6, 4.0]]), (90, 115), deux, d)[:2]] for d in ((19, 0), (0, 10))],
               lineaire_vrai=round(float(c @ (0, 16, 12) - 2 * (16**2 + 12**2))))
# Seuils de k : les prix et le retard de la chaise baissent en ligne droite quand k monte.
deux0, deux1 = (np.linalg.solve(np.array(deux, float).T, v) for v in ([90, 115], [2 * 15, 2 * 10]))
trois0, trois1 = (np.linalg.solve(A[:, 1:].T, v) for v in ([115, 105], [2 * 16, 2 * 12]))
retard = (A[:, 0] @ trois0 - 90) / (A[:, 0] @ trois1)  # la chaise entre
cuvette["seuils"] = l([min(deux0 / deux1), (2 * 45 + 3 * 57.5) / 60, min(retard, *(u / v for u, v in zip(trois0, trois1) if v > 0))], 3)


# Meilleurs plans en nombres entiers, par énumération : gain fixe à 60 et 61 h, puis baisse de 2 € par pièce de plus.
def entiers(scie, k):
    plans = [(x, y, z) for x in range(21) for y in range(31) for z in range(21) if 2 * x + 3 * y + z <= scie and 4 * x + 2 * y + 4 * z <= 80]
    return sorted(([sum(g * v - k * v * v for g, v in zip(GAINS, p)), *p] for p in plans), reverse=True)[:2]


arrondi = [3, 15, 9]
entier = dict(fixe60=entiers(60, 0), fixe61=entiers(61, 0), baisse=entiers(60, 2),
              arrondi=[sum(g * v - 2 * v * v for g, v in zip(GAINS, arrondi)), *(round(float(v)) for v in A @ arrondi)])
print(json.dumps(dict(simulateur=simulateur, pas=pas, sommets=sommets, prix=prix, controles=controles, cycle=cycle, klee=klee, hasard=hasard,
                      interieur=interieur, newton=newton, cuvette=cuvette, entier=entier), indent=1))
