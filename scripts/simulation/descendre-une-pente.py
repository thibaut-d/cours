"""Valeurs de référence de la leçon « Descendre une pente ».

Écrites dans src/lib/simulateurs/references/descendre-une-pente.json par :
node scripts/verifier-code.mjs --ecrire descendre-une-pente
Bac vitré de 2 m³ (prix inventés) : f = 100xy + 200/x + 400/y, en €. Vallée modèle : f = ½(x² + κy²).
"""
import json
from math import hypot, log

import numpy as np
from scipy.optimize import minimize

f = lambda p: 100 * p[0] * p[1] + 200 / p[0] + 400 / p[1]
g = lambda p: np.array([100 * p[1] - 200 / p[0] ** 2, 100 * p[0] - 400 / p[1] ** 2])
H = lambda p: np.array([[400 / p[0] ** 3, 100], [100, 800 / p[1] ** 3]])
a = lambda v, n=3: [round(float(x), n) + 0.0 for x in v]


def fixe(p, pas, n):
    l = [np.array(p, float)]
    for _ in range(n):
        l.append(l[-1] - pas * g(l[-1]))
    return l


def arriver(p, pas, tol=1e-3, n=5000):
    for k, q in enumerate(fixe(p, pas, n)):
        if hypot(q[0] - 1, q[1] - 2) < tol:
            return k
    return None


simulateur = []
for pas in (0.02, 0.1, 0.18, 0.25):
    for k in (1, 5, 10):
        for depart in ([-8, 4], [-8, 0.1]):
            p, D = np.array(depart, float), np.diag([1.0, k])
            trajet = [p]
            for _ in range(40):
                trajet.append(trajet[-1] - pas * D @ trajet[-1])
            simulateur.append(dict(a=pas, k=k, depart=depart, tour2=a(trajet[2], 6), distance=round(float(np.linalg.norm(trajet[-1])), 3) if 1 - pas * k > -1 else None))

# Minimum global du bac, sans le supposer : en p = ln x, q = ln y, la fonction est convexe.
r = minimize(lambda u: f(np.exp(u)), [1.0, 1.0], method="BFGS", options=dict(gtol=1e-6))
serre = np.linspace(0.2, 8, 400)
grille = min(f((x, y)) for x in serre for y in serre)
cycle = fixe([2, 2], 0.005, 5000)[-2:]
k = lambda x: x**4 - 4 * x**2 + x + 6
creux = lambda x, n=2000: x if n == 0 else creux(x - 0.02 * (4 * x**3 - 8 * x + 1), n - 1)
import sys
sys.setrecursionlimit(5000)


def sortie(p, pas, n=100):
    """Premier tour où une longueur n'est plus strictement positive."""
    for k, q in enumerate(fixe(p, pas, n)):
        if min(q) <= 0:
            return k
    return None


def armijo(p, pas0):
    """Tours, essais, essais hors du domaine, distance finale en mm ; arrêt sous 0,1 €/m."""
    p, tours, essais, hors = np.array(p, float), 0, 0, 0
    while np.linalg.norm(g(p)) > 0.1:
        d, pas = g(p), pas0
        while True:
            q, essais = p - pas * d, essais + 1
            if min(q) <= 0:
                hors += 1
            elif f(q) <= f(p) - 0.1 * pas * (d @ d):
                break
            pas /= 2
        p, tours = q, tours + 1
    return [tours, essais, hors, round(1000 * hypot(p[0] - 1, p[1] - 2), 2)]


def echelle(sx, sy, part):
    """Tours depuis (1,2 ; 2,4) m à 1 mm près, avec `part` fois le pas 2 / (λmin + λmax)."""
    x, y, pas, n = 1.2, 2.4, part * 2 / (400 * sx**2 + 100 * sy**2), 0
    while max(abs(x - 1), abs(y - 2)) > 1e-3:
        gx, gy = 100 * y - 200 / x**2, 100 * x - 400 / y**2
        x, y, n = x - pas * sx**2 * gx, y - pas * sy**2 * gy, n + 1
    return n


essai = [hypot(8 * 0.75**n, 0.1 * 1.5**n) for n in range(41)]
rho = lambda K: (K - 1) / (K + 1)
cartes = dict(
    points=[[*p, round(float(f(p)), 2), *a(g(p), 2), *a(np.linalg.eigvalsh(H(p)), 1)] for p in ((1, 1), (2, 2), (1, 2), (3, 3), (2, 1), (1, 4), (4, 1), (2.5, 2.5))],
    minimum=a(np.exp(r.x), 4), cout=round(float(r.fun), 4), grille_au_dessus=bool(grille >= 600),
    descente=[[n, *a(fixe([2, 2], 0.001, 100)[n]), round(float(f(fixe([2, 2], 0.001, 100)[n])), 2)] for n in (1, 2, 5, 10, 20, 50, 100)],
    tours_fixes=[[pas, arriver([2, 2], pas)] for pas in (0.001, 0.002, 0.004, 0.005)],
    cycle=sorted([*a(q), round(float(f(q)), 2)] for q in cycle),
    creux=[[d, round(creux(d), 3), round(k(creux(d)), 2)] for d in (2.0, 0.5, 0.0, -2.0)],
    sommet=[round(float(z), 3) for z in sorted(np.roots([4, 0, -8, 1]).real)],
    kappa=[[K, round(rho(K), 3), round(log(10) / -log(rho(K)), 1)] for K in (3, 10, 100, 1000)],
    bac=dict(kappa=round(float(np.linalg.cond(H((1, 2)))), 2), limite=round(float(2 / np.linalg.eigvalsh(H((1, 2)))[1]), 5), rho=round(rho(float(np.linalg.cond(H((1, 2))))), 3)),
    sorties=[[*p, pas, sortie(p, pas)] for p, pas in (((0.5, 0.5), 0.004), ((0.3, 3), 0.004), ((2, 2), 0.004))],
    armijo=[[pas0, *armijo([2, 2], pas0)] for pas0 in (0.02, 1)],
    echelles=[[sx, sy, part, echelle(sx, sy, part)] for sx, sy, part in ((1, 0.01, 1), (1, 0.01, 0.99), (1, 1, 1), (1, 2, 1), (1, 2, 0.8))],
    unites=[*a(g((2, 3)), 1), round(float(g((2, 3))[1]) / 100, 2)],
    essai=dict(plus_proche=int(np.argmin(essai)), sort_du_cadre=next(n for n in range(41) if 0.1 * 1.5**n > 6)),
    voisins=[[*p, round(float(f(p)), 2), round(2 / p[0] / p[1], 3)] for p in ((1.1, 2), (0.9, 2), (1, 2.2), (1.1, 2.2), (1.2, 2.4), (1.05, 2.1), (1, 1.8))],
)
print(json.dumps(dict(simulateur=simulateur, cartes=cartes), indent=1))
