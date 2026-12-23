"""Valeurs de référence de la leçon « Optimiser sous contraintes ».

Écrites dans src/lib/simulateurs/references/optimiser-sous-contraintes.json par :
node scripts/verifier-code.mjs --ecrire optimiser-sous-contraintes
Pièce : 40 W/K, 1,44 MJ/K, dehors 5 °C, départ 20 °C. Nuit x puis matin y, en kW, 7 h chacun ; l’écart perd la moitié
en 7 h (e^(-0,7) = 0,497, arrondi). Pompe et prix inventés : f = 35x² + 140y², en centimes.
"""
import json
from math import exp

import numpy as np
from scipy.optimize import minimize

a1, a2, H = np.array([12.5, 0]), np.array([6.25, 12.5]), np.diag([70.0, 280.0])
T1 = lambda p: 12.5 + a1 @ p
T2 = lambda p: 8.75 + a2 @ p
f = lambda p, m=40: 35 * p[0] ** 2 + 3.5 * m * p[1] ** 2
l = lambda v, n=3: [round(float(x), n) + 0.0 for x in v]


def resoudre(b, m=40, plafond=2.0, depart=(1.0, 1.0)):
    c = [dict(type="ineq", fun=lambda p: np.array([T1(p) - b, T2(p) - b])), dict(type="ineq", fun=lambda p: plafond - p[0]), dict(type="ineq", fun=lambda p: p)]
    return minimize(f, depart, args=(m,), jac=lambda p, m: np.array([70 * p[0], 7 * m * p[1]]), method="SLSQP", constraints=c, options=dict(ftol=1e-12))


simulateur = []
for b in (16, 18, 20):
    for m in (10, 20, 40):
        r = resoudre(b, m)
        debut, fin = ((b - 12.5) / 12.5, (b - 8.75) / 6.25)
        simulateur.append(dict(b=b, m=m, optimum=l(r.x), cout=round(float(r.fun), 2), debut=round(f((debut, (fin - debut) / 2), m), 2), fin=round(f((fin, 0), m), 2)))

prix = []
for b in (17, 18, 18.1, 19, 20):
    r = resoudre(b)
    prix.append([b, *l(r.x), round(float(r.fun), 3), round(float(r.multipliers[1]), 3)])
plafond = []
for b in (18, 18.5, 19, 20):
    r = resoudre(b, plafond=0.8)
    plafond.append([b, *l(r.x), round(float(r.fun), 3), round(float(r.multipliers[1]), 2), round(float(r.multipliers[2]), 2)])

# Fonction duale, par minimisation numérique du lagrangien.
duale = [[mu, round(float(minimize(lambda p: f(p) - mu * (T2(p) - 18), (0, 0), method="BFGS", options=dict(gtol=1e-8)).fun), 2)] for mu in (0, 2, 5, 8.288, 12)]
penalite = []
for w in (1, 10, 100, 1000):
    K = H + 2 * w * np.outer(a2, a2)
    p = np.linalg.solve(K, 2 * w * 9.25 * a2)
    penalite.append([w, *l(p), round(float(T2(p)), 3), round(float(2 * w * (18 - T2(p))), 2), round(float(np.linalg.cond(K)), 1)])

# Sans arrondir e^(-0,7) à la moitié : temps exact, une solution d’équation différentielle par palier.
q = exp(-0.7)
v1 = lambda p: 5 + 15 * q + 25 * (1 - q) * p[0]
v2 = lambda p: 5 + (v1(p) - 5) * q + 25 * (1 - q) * p[1]
r = minimize(f, (1.0, 1.0), method="SLSQP", constraints=dict(type="ineq", fun=lambda p: np.array([v1(p), v2(p)]) - 18))
exact = dict(optimum=l(r.x), cout=round(float(r.fun), 1), tenir=l((v1((0.44, 0.52)), v2((0.44, 0.52))), 2), choisi=l((v1((0.74, 0.37)), v2((0.74, 0.37))), 2), marge=l((v1((0.748, 0.374)), v2((0.748, 0.374))), 2), cout_marge=round(float(f((0.748, 0.374))), 1))

# Si la pompe consommait selon P^n (n = 1 : rendement constant) : moins cher pour x + 2y = 1,48, prix 10 et 40, par balayage fin.
lois = []
for n in (1, 1.5, 2, 3):
    x = np.linspace(0.44, 1.48, 104001)
    x = x[np.argmin(10 * x**n + 40 * ((1.48 - x) / 2) ** n)]
    lois.append([n, *l((x, (1.48 - x) / 2), 2), round(float(12.5 + 12.5 * x), 1)])
# Prix du matin sous lequel tenir 18 °C est le meilleur choix : mu1 s’annule au coin (0,44 ; 0,52).
bas, haut = 10.0, 40.0
while haut - bas > 1e-9:
    m = (bas + haut) / 2
    bas, haut = (m, haut) if np.linalg.solve(np.array([a1, a2]).T, [70 * 0.44, 7 * m * 0.52])[0] > 0 else (bas, m)
seuil = round(bas, 1)

# Le bac de « Descendre une pente » : égalité xyz = V, puis vitre d’au moins 1,5 m.
bac = lambda V: minimize(lambda u: 100 * u[0] * u[1] + 100 * u[1] * u[2] + 200 * u[0] * u[2], (1.2, 1.8, 1.1), method="SLSQP", bounds=[(0.3, 10)] * 3, constraints=dict(type="eq", fun=lambda u: u[0] * u[1] * u[2] - V), options=dict(ftol=1e-12))
vitre = minimize(lambda u: 100 * u[0] * u[1] + 200 / u[0] + 400 / u[1], (2, 2), method="SLSQP", bounds=[(0.3, 10)] * 2, constraints=dict(type="ineq", fun=lambda u: u[0] - 1.5), options=dict(ftol=1e-12))
cartes = dict(
    prix=prix, plafond=plafond, duale=duale, penalite=penalite, exact=exact, lois=lois, seuil=seuil,
    bac=dict(optimum=l(bac(2).x, 2), cout=round(float(bac(2).fun), 1), multiplicateur=round(float(bac(2).multipliers[0])), cout_21=round(float(bac(2.1).fun), 1)),
    vitre=dict(optimum=l(vitre.x, 2), cout=round(float(vitre.fun), 1), multiplicateur=round(float(vitre.multipliers[0]), 1)),
)
print(json.dumps(dict(simulateur=simulateur, cartes=cartes), indent=1))
