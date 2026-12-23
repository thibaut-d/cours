"""Valeurs de référence des simulateurs et des nombres de la leçon « Laplace, transformée en Z et systèmes linéaires ».

Écrites dans src/lib/simulateurs/references/laplace-et-z.json par :
node scripts/verifier-code.mjs --ecrire laplace-et-z
"""
import json

import numpy as np
from scipy import signal
from scipy.integrate import quad, solve_ivp
from scipy.linalg import expm
from scipy.optimize import brentq

M, K = 1, 100
r = lambda v, d=4: round(float(v), d) + 0.0
matrice = lambda c: np.array([[0, 1], [-K / M, -c / M]])


def coup(c, t):
    """Position (cm) après un coup de 1 N·s : l’exponentielle de matrice, sans la formule de la leçon."""
    return 100 * (expm(t * matrice(c)) @ [0, 1 / M])[0]


def rectangle(D, t):
    """Même impulsion, 1 N·s, donnée pendant D secondes : position (cm)."""
    eq = np.array([1 / D / K, 0])
    a = eq - expm(min(t, D) * matrice(2)) @ eq
    return 100 * (expm(max(t - D, 0) * matrice(2)) @ a)[0]


def poles(a, b, ordre):
    """Réponse de (s − a)/((s − a)² + b²), une ou deux fois à la suite, par espace d’état."""
    A, B, C = np.array([[a, -b], [b, a]]), np.array([1, 0]), np.array([1, 0])
    if ordre == 2:
        A = np.block([[A, np.zeros((2, 2))], [np.outer(B, C), A]])
        B, C = np.array([1, 0, 0, 0]), np.array([0, 0, 1, 0])
    return lambda t: C @ expm(t * A) @ B


def pas(c, T, methode):
    """Matrice d’un pas de T secondes."""
    A, I = matrice(c), np.eye(2)
    return {"exacte": lambda: expm(T * A), "explicite": lambda: I + T * A, "implicite": lambda: np.linalg.inv(I - T * A)}[methode]()


def frapper(acc, y0, v0, t0=0.0, duree=12.0):
    t = np.linspace(t0, t0 + duree, int(1000 * duree) + 1)
    return solve_ivp(lambda t, u: [u[1], acc(t, u[0]) - 2 * u[1]], (t0, t0 + duree), [y0, v0], t_eval=t, rtol=1e-9, atol=1e-10).y[0]


sortie = {"coups": [], "passages": [], "poles": [], "bode": [], "brefs": [], "lame": [], "mou": [], "bruit": []}
for c in (-2, 0, 2):
    for t in (0.1, 0.5, 1.3, 2.0):
        sortie["coups"].append({"c": c, "t": t, "y": r(coup(c, t), 3)})
    for T in (0.01, 0.03, 0.05, 0.1):
        for m in ("exacte", "explicite", "implicite"):
            P = pas(c, T, m)
            n = 15
            sortie["passages"].append({"c": c, "T": T, "methode": m, "module": r(abs(np.linalg.eigvals(P)).max(), 6), "n": n, "y": r(100 * (np.linalg.matrix_power(P, n) @ [0, 1 / M])[0], 3)})
for a in (-1, -0.3, 0, 0.3):
    for b in (0, 3, 6):
        for ordre in (1, 2):
            f = poles(a, b, ordre)
            sortie["poles"].append({"a": a, "b": b, "ordre": ordre, "y": [r(f(t), 3) for t in (0.7, 3.1, 9.5)]})
t = np.arange(0, 0.7, 0.001)
h = np.array([coup(2, x) for x in t])
sortie["sommet"] = {"t": r(t[h.argmax()], 3), "y": r(h.max(), 2)}
for D in (0.01, 0.3):  # coup de D secondes : sommet, écart avec le coup parfait donné au milieu
    y = np.array([rectangle(D, x) for x in t])
    parfait = np.array([coup(2, x - D / 2) if x > D / 2 else 0 for x in t])
    sortie["brefs"].append({"D": D, "sommet": r(y.max(), 3), "ecart": r(100 * abs(y - parfait).max() / h.max(), 1)})
lame = lambda t, y: 50 * y - 2 * y**3
lames = {v: frapper(lame, 5, v) for v in (-1, -2, -40, -60)}
for v, y in lames.items():
    sortie["lame"].append({"v": v, "y": r(y[160] - 5, 5), "lineaire": r(v * coup(2, 0.16) / 100, 3), "fin": r(y[-1], 2), "bas": r(y.min(), 1)})
d = lames[-2] - 5 - 2 * (lames[-1] - 5)  # écart à la linéarité, coup de 1 puis de 2 cm/s, en mm
sortie["lame_double"] = {"mm": r(10 * abs(d).max(), 3)}
for t0 in (0, 10):
    sortie["mou"].append({"t0": t0, "sommet": r(frapper(lambda t, y: -(100 - 4 * t) * y, 0, 100, t0, 3.0)[:1000].max(), 1)})

# Transformées, par intégration numérique.
laplace = lambda f, s: quad(lambda t: f(t) * np.exp(-s * t), 0, 40, limit=800)[0]
hs = lambda t: np.exp(-t) * np.sin(np.sqrt(99) * t) / np.sqrt(99)
sortie["laplace"] = {"h0": r(100 * laplace(hs, 0), 3), "h1": r(laplace(hs, 1), 5), "e3": r(laplace(lambda t: np.exp(-2 * t), 3), 4)}
# Lâchée de 5 cm : la solution après un aller-retour.
T = 2 * np.pi / np.sqrt(99)
sortie["lacher"] = {"T": r(T, 3), "y": r((expm(T * matrice(2)) @ [5, 0])[0], 2)}
# Pôle caché : w′ = w + x, puis (s − z)/(s + 2) ; sortie et intérieur après 10 s.
cache = lambda z: np.array([[1, 0], [1, -2]]), lambda z: np.array([1, -2 - z])
sortie["cache"] = [{"zero": z, "w": r((expm(10 * cache[0](z)) @ [1, 0])[0], 0), "y": r(cache[1](z) @ expm(10 * cache[0](z)) @ [1, 0], 1)} for z in (1, 1.01)]
# Sans frottement, poussée de 1 N à 10 rad/s, au plus près de 3 s.
s = solve_ivp(lambda t, u: [u[1], np.cos(10 * t) - 100 * u[0]], (0, 3.2), [0, 0], max_step=0.005, rtol=1e-9)
sortie["bord"] = {"coup": r(max(abs(coup(0, x)) for x in np.arange(0, 1, 0.001)), 1), "pousse": r(100 * abs(s.y[0]).max(), 0)}
for w in (0.1, 1, 2, 10, 20, 30, 100, 1000):
    x, v = np.linalg.solve(1j * w * np.eye(2) - matrice(2), [0, 1 / M])
    sortie["bode"].append({"w": w, "gain": r(100 * abs(x), 4), "phase": r(np.degrees(np.angle(x)), 1), "dB": r(20 * np.log10(100 * abs(x)), 1)})
w = np.arange(5, 15, 0.001)
g = signal.bode(([100], [1, 2, 100]), w)[1]
large = np.ptp(w[g >= g.max() - 10 * np.log10(2)])
sortie["largeur"], sortie["largeur_hz"] = r(large, 2), r(large / (2 * np.pi), 2)
pic = 1 / np.polyval([1, 2, 100], 1j * w[g.argmax()])
sortie["pic"] = {"w": r(w[g.argmax()], 2), "dB": r(g.max(), 1), "phase": r(np.degrees(np.angle(pic)), 1)}
# Énergie de l’oscillation, 1 N : ressort au plus lent, vitesse à 100 rad/s.
A = abs(1 / np.polyval([1, 2, 100], 100j))
sortie["energie"] = r((K * 0.01**2 / 2) / (M * (100 * A) ** 2 / 2), 1)
# Force au sol, (2s + 100)/(s² + 2s + 100) : pente loin après le zéro.
g = signal.bode(([2, 100], [1, 2, 100]), [1e4, 1e5])[1]
sortie["pente_sol"] = r(g[1] - g[0], 1)
# cont2discrete : modules des pôles pour 0,05 s.
sortie["c2d"] = {m: r(abs(np.roots(signal.cont2discrete(([1], [1, 2, 100]), 0.05, m)[1])).max(), 3) for m in ("zoh", "impulse", "euler", "backward_diff")}
# Un coup de 1 N·s, un capteur dont l’erreur a un écart type de 0,5 mm, 100 points par seconde pendant 6 s.
t = 0.01 * np.arange(600)
mesures = hs(t) + np.random.default_rng(2026).normal(0, 5e-4, (4000, 600))
for w in (10, 20, 30, 100):
    vrai = 1 / (100 - w**2 + 2j * w)
    lu = 0.01 * mesures @ np.exp(-1j * w * t)
    sortie["bruit"].append({"w": w, "erreur": r(100 * np.sqrt(np.mean(abs(lu - vrai) ** 2)) / abs(vrai), 1)})
# 2 N pendant 0,3 s : somme de petits coups, puis solution exacte par l’exponentielle de matrice.
du, ts = 0.0001, 0.0001 * np.arange(6001)
for t1 in (0.1, 0.6):
    n = round(t1 / du)
    somme = 100 * du * sum(2 * hs(ts[n] - ts[: min(n + 1, 3000)]))
    sortie.setdefault("poussee", []).append({"t": t1, "somme": r(somme, 3), "exact": r(0.6 * rectangle(0.3, t1), 3)})
# Aire sous |h| : la borne de la leçon, 1/√99, et la vraie valeur, plus petite.
aire = quad(lambda t: abs(hs(t)), 0, 20, limit=800)[0]
sortie["aire"] = {"borne": r(quad(lambda t: np.exp(-t) / np.sqrt(99), 0, 40)[0], 4), "vraie": r(aire, 4)}
# Discret : somme en z, angle du pôle, durée d’un tour, limite d’Euler explicite.
e = np.linalg.eigvals(pas(2, 0.05, "exacte"))
sortie["discret"] = {
    "z2": r(sum(0.8**n * 2.0**-n for n in range(200)), 3),
    "angle": r(np.degrees(abs(np.angle(e[0]))), 1),
    "tour": r(2 * np.pi / 6, 2),
    "limite": r(brentq(lambda T: abs(np.linalg.eigvals(pas(2, T, "explicite"))).max() - 1, 0.001, 0.1), 4),
}
# Le condensateur, 1/(10s + 1) : pôle de la suite relevée chaque seconde, gains en dB.
g = signal.bode(([1], [10, 1]), [0.1, 1])[1]
sortie["condensateur"] = {"pole": r(signal.cont2discrete(([1], [10, 1]), 1, "zoh")[1][1] * -1, 3), "coude": r(g[0], 1), "decade": r(g[1], 1)}
print(json.dumps(sortie, indent=1))
