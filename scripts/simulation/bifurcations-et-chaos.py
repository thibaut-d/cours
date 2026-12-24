"""Valeurs de référence de la leçon « Bifurcations et chaos ».

Écrites dans src/lib/simulateurs/references/bifurcations-et-chaos.json par :
node scripts/verifier-code.mjs --ecrire bifurcations-et-chaos
Lame : x″ = k·x − 2·x³ + p − c·x′ (cm, s, 1 kg). Oscillateur dans le vent : x″ = −100·x + a·v − q·v³.
Lorenz : 10, 8/3 et le réglage ρ, sans unité. Aucune trajectoire chaotique n’est écrite : seulement des conclusions,
des comptes sur beaucoup de départs et des temps de séparation arrondis.
"""
import json
from math import dist, log, pi, sqrt

import numpy as np


def rk4(f, u, h):
    a = f(u)
    b = f(u + h / 2 * a)
    c = f(u + h / 2 * b)
    d = f(u + h * c)
    return u + h / 6 * (a + 2 * b + 2 * c + d)


sortie = {}

# --- La lame poussée de côté ------------------------------------------------------------------------------------
equilibres = lambda p, k=50: sorted(x.real for x in np.roots([-2, 0, k, p]) if abs(x.imag) < 1e-6)
xpli = sqrt(50 / 6)


def lacher(x0, p, c=2, duree=20, h=0.01, k=50):
    f = lambda u: np.array([u[1], k * u[0] - 2 * u[0] ** 3 + p - c * u[1]])
    u = np.array([x0, 0.0])
    for _ in range(int(duree / h)):
        u = rk4(f, u, h)
    return u[0]


def bord(sens, depart):  # poussée qui fait basculer, pas de 0,1 cm/s²
    x = depart
    for i in range(2000):
        p = sens * i / 10
        g = lambda x: 50 * x - 2 * x**3 + p
        for _ in range(200):  # on suit l’équilibre voisin avec Newton
            x -= g(x) / (50 - 6 * x * x)
        if x * depart < 0 or abs(g(x)) > 1e-6:
            return p


def periode(p):  # petite oscillation autour de l’équilibre de droite, c = 2 kg/s
    x = equilibres(p)[-1]
    im = np.linalg.eigvals([[0, 1], [50 - 6 * x * x, -2]]).imag.max()
    return 2 * pi / im


sortie["lame"] = {
    "pli": [round(xpli, 2), round(4 * xpli**3, 1)],
    "comptes": {str(p): len(equilibres(p)) for p in (0, -60, -96, -97, -120)},
    "equilibres60": [round(x, 2) for x in equilibres(-60)],
    "bascule": [bord(-1, 5), bord(1, -5)],
    "arrivee": [round(lacher(2.9, -97), 2), round(equilibres(-97)[0], 2)],
    "periodes": [round(periode(p), 2) for p in (0, -60, -90)],
    "fourche": [round(sqrt(k / 2), 2) for k in (2, 8, 50)],
    "fourcheLacher": [round(lacher(0.1, 0, k=k, duree=60), 2) for k in (-8, 2, 8)],
    "fourchePoussee": [len(equilibres(1, k)) for k in (-8, 2, 8)],
}


# --- La masse et son ressort dans le vent -----------------------------------------------------------------------
def tours(cas, duree=160, h=0.01):  # (a, départ, q, s) → taille du mouvement (cm) sur les 2 dernières secondes
    a, x0, q, s = np.array(cas, float).T
    f = lambda u: np.array([u[1], -100 * u[0] + a * u[1] - q * u[1] ** 3 - s * u[1] ** 5])
    u, plus, n = np.array([x0, 0 * x0]), 0 * x0, round(duree / h)
    for i in range(n):
        u = rk4(f, u, h)
        if i > n - 200:
            plus = np.maximum(plus, abs(u[0]))
    return [round(float(v), 1) for v in plus]


taille = lambda a, q=0.001: sqrt(4 * a / (3 * q)) / 10
doux = [(a, x0, 0.001, 0) for a in (-0.3, 0.3, 1.2, 10) for x0 in (0.1, 4.0)]
# freinage en −q·v³ remplacé par une poussée +q·v³, et un freinage en v⁵
dur = [(a, x0, -0.001, 2e-6) for a, x0 in ((-0.05, 0.5), (-0.05, 1.5), (0.02, 0.5), (-0.13, 3.0))]
tailles = tours(doux + dur)
sortie["vent"] = {
    "simule": [[a, tailles[2 * i], tailles[2 * i + 1]] for i, a in enumerate((-0.3, 0.3, 1.2, 10))],
    "formule": [[a, round(taille(a), 1)] for a in (0.3, 1.2, 10)],
    "valeursPropres": [round(v, 2) for v in (0.3 / 2, sqrt(100 - 0.15**2))],
    "brutal": [[c[0], c[1], t] for c, t in zip(dur, tailles[8:])],
    # bilan d’énergie a + (3/4)·q·W − (5/8)·s·W² = 0, avec W = V² : les deux cycles à a = −0,05, et leur pli
    "bilan": [round(sqrt(w) / 10, 2) for w in sorted(np.roots([-5 / 8 * 2e-6, 3 / 4 * 0.001, -0.05]).real)],
    "pliCycles": round(-9 / 40 * 0.001**2 / 2e-6, 4),
}


# --- La suite logistique ----------------------------------------------------------------------------------------
def suite(r, x, n):
    l = [x]
    for _ in range(n):
        l.append(r * l[-1] * (1 - l[-1]))
    return l


def cycle(r, jeter=10000):
    l = suite(r, 0.2, jeter + 200)[jeter:]
    return next((p for p in range(1, 65) if all(abs(l[i + p] - l[i]) < 1e-6 for i in range(100))), 0)


def lyapunov(r, n=100000):
    x, s = suite(r, 0.2, 1000)[-1], 0.0
    for _ in range(n):
        s += log(abs(r * (1 - 2 * x)))
        x = r * x * (1 - x)
    return s / n


def ecarts(r, x0, d0, seuil=0.1, n=60):
    a, b = suite(r, x0, n), suite(r, x0 + d0, n)
    return next(i for i in range(n) if abs(a[i] - b[i]) > seuil)


voisins = [abs(a - b) for a, b in zip(suite(3.9, 0.35, 30), suite(3.9, 0.350001, 30))]
autres = [ecarts(3.9, i / 40, 1e-6) for i in range(1, 20)]
sortie["logistique"] = {
    "periodes": {str(r): cycle(r) for r in (2.8, 3.2, 3.5, 3.55, 3.83, 3.9)},
    "cycles": {str(r): sorted(round(x, 3) for x in suite(r, 0.2, 10000)[-cycle(r):]) for r in (2.8, 3.2, 3.5, 3.83)},
    "lyapunov": {str(r): round(lyapunov(r), 1) for r in (2.8, 3.2, 3.5, 3.83, 3.9, 4.0)},
    # écart au point fixe après n années : très lent à r = 3
    "lenteur": [[r, n, round(abs(suite(r, 0.2, n)[-1] - (1 - 1 / r)), 4)] for r in (2.8, 3.0) for n in (20, 100, 1000)],
    # deux étangs partis de 0,35 : ensemble 16 ans (écart sous 0,004), écart de plus de 0,1 à 21 ans et jusqu’à 27 ans
    "separation": ecarts(3.9, 0.35, 1e-6),
    "ensuite": [bool(max(voisins[:17]) < 0.004), bool(min(voisins[21:28]) > 0.1), bool(max(voisins[21:28]) > 0.8)],
    # sur 19 départs, de 0,025 à 0,475 (x et 1 − x donnent la même suite) : combien se séparent entre 20 et 30 ans
    "separationsAutres": sum(20 <= t <= 30 for t in autres),
    "plusLong": [max(autres), (autres.index(max(autres)) + 1) / 40],
    # Euler sur y′ = y·(1 − y) avec un pas h : une suite logistique de réglage 1 + h
    "euler": {str(h): cycle(1 + h) for h in (0.5, 2.3, 2.7)},
}


# --- Le modèle de Lorenz ----------------------------------------------------------------------------------------
def lorenz(rho):
    def f(u):
        x, y, z = u
        return np.array([10 * (y - x), x * (rho - z) - y, x * y - 8 / 3 * z])

    return f


def autrement(u):  # le même modèle, avec les opérations dans un autre ordre
    x, y, z = u
    return np.array([10 * y - 10 * x, 28 * x - x * z - y, x * y - z * 8 / 3])


F28 = lorenz(28)
hasard = np.random.default_rng(2026)
N = 1001
nuage = hasard.normal([[0], [0], [25]], 5, (3, N))
for _ in range(1000):  # les mêmes départs que code/04-horizon.py
    nuage = rk4(F28, nuage, 0.01)

# premier instant où l’écart atteint 5 : quatre départs décalés, un pas divisé par deux, un autre ordre d’opérations
DECALAGES = (1e-3, 1e-4, 1e-6, 1e-8)
a = np.repeat(nuage[:, None], 5, 1)  # rangée 0 : le calcul de base
a[0, 1:] += np.array(DECALAGES)[:, None]
b, c, instants = nuage, nuage, np.zeros((6, N))
for i in range(1, 4001):
    a = rk4(F28, a, 0.01)
    b = rk4(F28, rk4(F28, b, 0.005), 0.005)
    c = rk4(autrement, c, 0.01)
    e2 = ((np.concatenate([a[:, 1:], b[:, None], c[:, None]], 1) - a[:, :1]) ** 2).sum(0)
    instants[(instants == 0) & (e2 >= 25)] = i / 100
instants[instants == 0] = 99  # pas encore séparés à t = 40 : sans effet sur les médianes
s3, s4, s6, s8, schema, arrondi = instants


def exposant(duree, m=100, d0=1e-7):  # le voisin est ramené à la distance d0 toutes les 0,5 unité de temps
    a = nuage[:, :m].copy()
    b = a.copy()
    b[0] += d0
    s = np.zeros(m)
    for i in range(int(duree * 100)):
        a, b = rk4(F28, a, 0.01), rk4(F28, b, 0.01)
        if i % 50 == 49:
            d = np.sqrt(((a - b) ** 2).sum(0))
            s += np.log(d / d0)
            b = a + (b - a) * d0 / d
    return s / duree


court, long = exposant(10, 200), exposant(200)


def moyennes(h, m=200, duree=100):
    u, z, haut, droite = nuage[:, :m].copy(), 0.0, 0.0, 0.0
    n = int(duree / h)
    for _ in range(n):
        u = rk4(F28, u, h)
        z, haut, droite = z + u[2], haut + (u[2] > 35), droite + (u[0] > 0)
    return z / n, haut / n, droite / n, u


z1, haut, droite, fin = moyennes(0.01)
z2 = moyennes(0.02)[0]

# à ρ = 20 : l’agitation (x change de signe) dure parfois longtemps, puis tout se calme
calme, dernier = nuage[:, :200].copy(), np.zeros(200)
for i in range(1, 10001):
    avant, calme = calme, rk4(lorenz(20), calme, 0.01)
    dernier[avant[0] * calme[0] < 0] = i / 100


def pas_simple(u, rho, h=0.01):
    x, y, z = u
    f = lambda x, y, z: (10 * (y - x), rho * x - x * z - y, x * y - 8 * z / 3)
    a = f(x, y, z)
    b = f(x + h / 2 * a[0], y + h / 2 * a[1], z + h / 2 * a[2])
    c = f(x + h / 2 * b[0], y + h / 2 * b[1], z + h / 2 * b[2])
    d = f(x + h * c[0], y + h * c[1], z + h * c[2])
    return [v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) for i, v in enumerate(u)]


def simulateur(rho, d0):
    a, b = [5.0, 5.0, 20.0], [5.0 + d0, 5.0, 20.0]
    for i in range(2000):
        a, b = pas_simple(a, rho), pas_simple(b, rho)
        if dist(a, b) >= 5:
            return i + 1
    return -1


entier = lambda v: int(round(float(v)))
part = lambda v, bas, haut: bool(np.mean((v > bas) & (v < haut)) > 0.97)  # presque tous les départs
sortie["lorenz"] = {
    # temps médians pour que l’écart atteigne 5 (1 001 départs), et la formule ln(5/d0)/0,906
    "horizons": [[d, entier(np.median(t)), entier(log(5 / d) / 0.906)] for d, t in zip(DECALAGES[1:], (s4, s6, s8))],
    "decalage": [bool(0.5 < log(5 / d) / 0.906 - np.median(t) < 1.2) for d, t in zip(DECALAGES[1:], (s4, s6, s8))],
    # d0 = 1e-4 : neuf sur dix entre 8 et 15 ; environ sept sur dix avant la formule, moins d’un sur vingt avant 8
    "plage4": [bool(np.mean((s4 > 8) & (s4 < 15)) > 0.9), bool((s4 < 7).any() and (s4 > 16).any())],
    "avantFormule": [bool(np.mean(s4 < log(5e4) / 0.906) > 0.6), bool(np.mean(s4 <= 8) < 0.05)],
    "gainParDix": round(log(10) / 0.906, 1),
    "erreurs": [bool(8 < np.median(s3) < 9), entier(np.median(schema)), bool(33 < np.median(arrondi) < 39)],
    "exposantCourt": [bool(court.min() < 0.65), bool(court.max() > 1.15)],
    "exposantLong": [round(float(long.mean()), 1), part(long, 0.8, 1.0)],
    "moyenneEntre23et24": [part(z1, 23, 24), part(z2, 23, 24)],
    "partHaute": [entier(100 * haut.mean()), part(haut, 0.08, 0.16)],
    "partDroite": [bool(abs(droite.mean() - 0.5) < 0.03), part(droite, 0.3, 0.7)],
    "finDispersee": bool(fin[2].min() < 12 and fin[2].max() > 38),
    "borne": bool(abs(fin[0]).max() < 20 and fin[2].max() < 50),
    "calme20": [bool(np.mean(abs(abs(calme[0]) - sqrt(8 / 3 * 19)) < 0.05) > 0.95), bool(40 < (calme[0] > 0).sum() < 160)],
    "agite20": [bool((dernier > 20).any()), bool(np.mean(dernier > 50) < 0.1)],
    "simulateur": [{"rho": r, "d0": d, "pas": simulateur(r, d)} for r in (10, 20, 28, 35) for d in (0.1, 0.001, 0.0001, 0.000001)],
}
print(json.dumps(sortie, ensure_ascii=False, indent=1))
