"""Valeurs de référence de la leçon « Trouver une racine ».

Écrites dans src/lib/simulateurs/references/trouver-une-racine.json par :
node scripts/verifier-code.mjs --ecrire trouver-une-racine
Racines : SciPy, sans les méthodes de la leçon. Vol sans pas fixe : solve_ivp. Aucun nombre dominé par l’arrondi.
"""
import json
from math import atan, atan2, cos, degrees, hypot, pi, radians, sin

import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq, fsolve, minimize_scalar

g = 9.81


def frein(cd):
    return 1.2 * cd * pi * 0.11**2 / (2 * 0.43)


def pas(e, dt, k):
    x, y, vx, vy = e
    v = (vx * vx + vy * vy) ** 0.5
    return x + vx * dt, y + vy * dt, vx - k * v * vx * dt, vy - (g + k * v * vy) * dt


def depart(angle, v0):
    return 0.0, 0.0, v0 * cos(radians(angle)), v0 * sin(radians(angle))


def portee(angle, dt=0.01, k=frein(0.25), mur=None):
    """Euler, puis passage au sol entre deux points ; mur : (distance, hauteur), le ballon tombe à son pied."""
    e = depart(angle, 25)
    while True:
        s = pas(e, dt, k)
        if mur and e[0] < mur[0] <= s[0] and np.interp(mur[0], [e[0], s[0]], [e[1], s[1]]) < mur[1]:
            return float(mur[0])
        if s[1] < 0:
            return float(np.interp(0, [s[1], e[1]], [s[0], e[0]]))
        e = s


def vol(angle, k=frein(0.25)):
    """Portée du modèle, sans erreur de pas visible."""
    sol = lambda t, e: e[1] if t > 0.01 else 1.0
    sol.terminal, sol.direction = True, -1
    s = solve_ivp(lambda t, e: [e[2], e[3], -k * hypot(e[2], e[3]) * e[2], -g - k * hypot(e[2], e[3]) * e[3]], (0, 9), depart(angle, 25), events=sol, rtol=1e-10, atol=1e-11)
    return float(s.y_events[0][0][0])


def angle(d, a, b, p=portee, **o):
    return brentq(lambda t: p(t, **o) - d, a, b, xtol=1e-11)


def position(q, dt=0.01, k=frein(0.25)):
    """Une colonne par tir : q = [angles, vitesses]."""
    u = np.radians(q[0])
    e = 0 * u, 0 * u, q[1] * np.cos(u), q[1] * np.sin(u)
    for _ in range(round(2 / dt)):
        e = pas(e, dt, k)
    return np.array(e[:2])


def corrige(q, h=0.01):
    """Un pas de Newton à deux inconnues ; J en différences centrées."""
    J = np.stack([(position(q + e) - position(q - e)) / (2 * h) for e in np.eye(2)[..., None] * h], axis=1)
    s = np.linalg.solve(J.transpose(2, 0, 1), (position(q) - cible).T[..., None])
    return q - s[..., 0].T, J[..., 0]


def essais(methode, x, y=None, tol=1e-3):
    """Étapes et nombre d’appels à la portée, cible à 35 m, jusqu’à une correction sous tol."""
    appels = 0

    def f(t):
        nonlocal appels
        appels += 1
        return portee(t) - 35

    n = 0
    if methode == "dichotomie":
        fx, _ = f(x), f(y)
        while y - x >= tol:
            m = (x + y) / 2
            n += 1
            x, y = (m, y) if f(m) * fx > 0 else (x, m)
    if methode == "secante":
        fx, fy = f(x), f(y)
        while abs(y - x) >= tol:
            x, fx, y = y, fy, y - fy * (y - x) / (fy - fx)
            fy = f(y)
            n += 1
    if methode in ("newton", "point fixe"):
        s = 1
        while abs(s) >= tol:
            s = -f(x) / ((f(x + 0.1) - f(x - 0.1)) / 0.2) if methode == "newton" else -f(x)
            x += s
            n += 1
    if methode == "brentq":
        n = brentq(f, x, y, xtol=tol, full_output=True)[1].iterations
    return {"methode": methode, "etapes": n, "appels": appels}


def trompe(c=0.01, x=10.0, tol=0.01):
    """Arrêt sur la seule correction, avec une règle trop timide."""
    n = 0
    while True:
        s, n = -c * (portee(x) - 35), n + 1
        x += s
        if abs(s) <= tol:
            return {"corrections": n, "angle": round(x, 1), "ecart": round(portee(x) - 35, 2), "reste": round(angle(35, 10, 40) - x, 1)}


V = 625 / g
vide = lambda t, d: V * sin(radians(2 * t)) - d
derivee = lambda t: 2 * radians(1) * V * cos(radians(2 * t))


def newton(x, f, fp, n):
    L = [x]
    for _ in range(n):
        x -= f(x) / fp(x)
        L.append(x)
    return L


def fixe(c, x, n=8):
    L = [x]
    for _ in range(n):
        x -= c * (portee(x) - 35)
        L.append(round(x, 2))
    return L


# Sommet : la portée calculée a de minuscules cassures ; on le cherche sur le vol sans pas.
haut = minimize_scalar(lambda t: -vol(t), bounds=(30, 50), method="bounded", options={"xatol": 1e-7})
mur = (9, 2)
a, b = 5.0, 40.0
while b - a > 1e-6:
    m = (a + b) / 2
    a, b = (m, b) if portee(m, mur=mur) < 15 else (a, m)

cible = np.array([[35.0], [2.0]])
q, suite2 = np.array([[30.0], [25.0]]), []
for _ in range(3):
    e = position(q) - cible
    suite2.append([round(float(z), 3) + 0.0 for z in (*q[:, 0], *e[:, 0])])
    q, J = corrige(q)
z = np.array([[t, v] for t in range(0, 91, 5) for v in range(5, 61, 5)], float).T
for _ in range(50):
    z = corrige(z)[0]
arrivees = int(np.sum(np.abs(z - q).max(axis=0) < 1e-3))
perdu, chemin = np.array([[80.0], [50.0]]), []
for _ in range(60):
    perdu = corrige(perdu)[0]
    chemin.append([round(float(u), 1) for u in perdu[:, 0]])
arc = newton(1.5, atan, lambda x: 1 / (1 + x * x), 4)

print(json.dumps({
    "portees": [{"angle": t, "portee": round(portee(t), 6)} for t in (5, 10, 25, 32.5, 40, 50, 60, 80)],
    "vol_40": round(vol(40), 3),
    "sommet": {"angle": round(haut.x, 1), "portee": round(-haut.fun, 2), "programme": round(max(portee(t) for t in np.arange(41, 42, 0.01)), 2)},
    "angles_35": [round(angle(35, 10, 40), 6), round(angle(35, 45, 85), 6)],
    "angles_35_modele": [round(angle(35, 10, 39, vol), 2), round(angle(35, 45, 85, vol), 2)],
    "angles_35_selon_pas": [{"dt": dt, "angle": round(angle(35, 10, 40, dt=dt), 3)} for dt in (0.02, 0.01, 0.005, 0.0025)],
    "angles_35_selon_cd": [{"cd": c, "angle": round(angle(35, 10, 38, vol, k=frein(c)), 1)} for c in (0.2, 0.25, 0.3)],
    "pentes": [{"angle": round(t, 1), "pente": round((portee(t + 0.1) - portee(t - 0.1)) / 0.2, 2)} for t in (25.484, 57.898, angle(40, 10, 41))],
    "a_10_cm_pres": [{"d": d, "de": round(angle(d - 0.1, 10, 41.2), 2), "a": round(angle(d + 0.1, 10, 41.2), 2)} for d in (35, 40)],
    "mur": {"angle": round(a, 3), "avant": portee(a, mur=mur), "apres": round(portee(b, mur=mur), 2)},
    "vide": [{"depart": s, "cible": d, "angles": [round(x, 6) for x in newton(s, lambda t: vide(t, d), derivee, n)]}
             for s, d, n in ((10, 35, 4), (30, 35, 5), (40, 35, 7), (44, 35, 7), (10, 55, 5), (30, 55, 3), (40, 55, 6), (44, 55, 8), (10, 70, 4), (40, 70, 4))],
    "vide_racines": [{"cible": d, "basse": round(brentq(lambda t: vide(t, d), 0, 45), 6)} for d in (35, 55)],
    "arctan": [round(x, 2) for x in arc],
    "cycle": newton(0, lambda x: x**3 - 2 * x + 2, lambda x: 3 * x * x - 2, 4),
    "point_fixe": [{"c": c, "angles": fixe(c, x)} for c, x in ((1, 20), (3, 25), (1, 60), (-1, 60), (0.01, 10))],
    "correction_seule": trompe(),
    "deux_conditions_seules": [round(brentq(lambda t: float(position(np.array([[t], [25.0]]))[i, 0]) - v, 5, 60), 1) for i, v in ((0, 35), (1, 2))],
    "comparaison": [essais("dichotomie", 20, 30), essais("point fixe", 25), essais("newton", 25), essais("secante", 20, 30), essais("brentq", 20, 30)],
    "comparaison_10_40": [essais(m, 10, 40) for m in ("dichotomie", "secante", "brentq")],
    "deux": {"etapes": suite2, "racine": [round(float(z), 3) for z in fsolve(lambda z: position(z) - cible[:, 0], [30, 25])], "J": np.round(corrige(np.array([[30.0], [25.0]]))[1], 3).tolist(),
             "vide": [round(degrees(atan2(10.81, 17.5)), 1), round(hypot(10.81, 17.5), 1)], "departs": 19 * 12, "arrivees": arrivees, "perdu": chemin[:3], "fin": chemin[-2:]},
}, indent=1))
