"""Valeurs de référence de la leçon « Espace de phase, équilibres et stabilité ».

Écrites dans src/lib/simulateurs/references/espace-de-phase-et-equilibres.json par :
node scripts/verifier-code.mjs --ecrire espace-de-phase-et-equilibres
Lame à deux positions : x en cm, v en cm/s, v′ = 50x − 2x³ − c·v (masse 1 kg). Oscillateur : 100 N/m.
Fins de trajectoire : DOP853. Balayages : RK4 vectorisé, pas de 0,002 s ; bornes arrondies à la grille.
"""
import json
from math import exp, hypot, log, sqrt

import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import expm


def lame(c, k3=2.0, pente=0.0):
    return lambda t, u: np.array([u[1], 50 * u[0] - k3 * u[0] ** 3 - c * u[1] + pente])


def ressort(c, cube=0.0):
    return lambda t, u: np.array([u[1], -100 * u[0] - c * u[1] - cube * u[1] ** 3])


def rk4(f, t, u, h):
    a = f(t, u)
    b = f(t + h / 2, u + h / 2 * a)
    c = f(t + h / 2, u + h / 2 * b)
    d = f(t + h, u + h * c)
    return u + h / 6 * (a + 2 * b + 2 * c + d)


euler = lambda f, t, u, h: u + h * f(t, u)


def aller(m, f, u, T, h):
    l = [np.array(u, float)]
    for i in range(round(T / h)):
        l.append(m(f, i * h, l[-1], h))
    return np.array(l)


taille = lambda u: hypot(u[0], u[1] / 10)
fin = dict(method="DOP853", rtol=1e-10, atol=1e-11)
simulateur = []
for x in (3, 6, 8.5, 10.5):
    for c in (2, 5, 20):
        milieu = lambda t, u: u[0]
        r = solve_ivp(lame(c), (0, 6), [x, 0], events=milieu, **fin)
        simulateur.append(dict(x=x, c=c, fin=[round(float(v), 5) + 0.0 for v in r.y[:, -1]], passages=len(r.t_events[0])))


def bornes(c, x, v, k3=2.0, h=0.002):
    """Départs où l’arrivée change de côté."""
    u = np.array([x, v], float)
    for _ in range(round(min(12, 24 / c) / h)):
        u = rk4(lame(c, k3), 0, u, h)
    s = np.sign(u[0])
    return [[round(float(q), 2), round(float(p), 2)] for q, p, a, b in zip((x if len(set(x)) > 1 else v)[:-1], (x if len(set(x)) > 1 else v)[1:], s, s[1:]) if a != b]


x = np.arange(1, 281) * 0.05
petit = np.arange(1, 301) * 0.01
coup = np.arange(-60, 61.0)
vp = lambda J: sorted(([round(float(z.real), 3) + 0.0, round(float(z.imag), 3) + 0.0] for z in np.linalg.eigvals(J).astype(complex)))
S = np.array([[0, 1], [-100, -2.0]])


def loupe(e):
    vrai = aller(rk4, lame(2), [5 + e, 0], 1, 0.01)[:, 0] - 5
    droit = np.array([(expm(S * 0.01 * i) @ [e, 0])[0] for i in range(101)])
    return round(float(abs(vrai - droit).max()), 3)


def entree(x0):
    """Lame complète, départ sur la droite d’entrée du système linéarisé : côté d’arrivée."""
    pente = -1 - sqrt(51)
    return [x0, round(pente * x0, 2), round(float(aller(rk4, lame(2), [x0, pente * x0], 6, 0.001)[-1, 0]))]


def quitte(x0):
    l = aller(rk4, lame(2), [x0, 0], 3, 0.001)[:, 0]
    return round(float(np.argmax(l > 1)) / 1000, 2)


force = lambda x: 50 * x - 2 * x**3
V = lambda u: u[1] ** 2 / 2 + (u[0] ** 2 - 25) ** 2 / 2
descente = aller(rk4, lame(2), [6, 0], 3, 0.001)
cartes = dict(
    pente=[[a, b, 50 * a - 2 * a**3 - 2 * b] for a, b in ((3, 0), (3, 20), (3, -20), (6, 0))],
    trajet=[[round(t / 10, 1), *(round(float(v), 2) for v in descente[100 * t])] for t in range(0, 11)],
    penchee=[round(float(z), 2) for z in sorted(np.roots([-2, 0, 50, 20]).real)],
    quitte=[quitte(0.01), quitte(0.0001)], ecart_quitte=round(log(100) / (sqrt(51) - 1), 2),
    valeurs_propres={"cotes": vp(S), "milieu": vp(np.array([[0, 1], [50, -2.0]])), "c25": vp(np.array([[0, 1], [-100, -25.0]])), "c0": vp(np.array([[0, 1], [-100, 0.0]]))},
    loupe=[[e, loupe(e)] for e in (0.1, 0.5, 1, 2, -0.5, -2)],
    entree=[entree(x0) for x0 in (0.5, 1, 2, 3)],
    muet=[[q, *(round(taille(aller(rk4, ressort(0, q), [1, 0], T, 0.01)[-1]), 2) for T in (5, 10))] for q in (0.001, 0.0, -0.001)],
    euler=[dict(methode=n, c=c, h=h, taille=round(taille(aller(m, ressort(c), [1, 0], 3, h)[-1]), 4), vrai=round(taille(expm(np.array([[0, 1], [-100, -c]]) * 3.0) @ [1, 0]), 4))
           for n, m in (("euler", euler), ("rk4", rk4)) for c, h in ((0, 0.01), (2, 0.01), (2, 0.03))],
    bornes={"2": bornes(2, x, 0 * x), "5": bornes(5, x, 0 * x), "coup": bornes(2, 5 + 0 * coup, coup), "serree": bornes(2, petit, 0 * petit, 50.0, 0.001)},
    energie=[[a, b, V((a, b))] for a, b in ((0, 0), (5, 0), (6, 0), (3, 0), (8.5, 0), (5, 20), (5, 25))], bord=round(5 * sqrt(2), 2), joules=V((0, 0)) * 1e-4,
    descente=[[round(t / 10, 1), round(float(V(descente[100 * t])), 1)] for t in range(0, 11)],
)
print(json.dumps(dict(simulateur=simulateur, cartes=cartes), indent=1))
