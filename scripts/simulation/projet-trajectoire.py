"""Valeurs de référence de la leçon « Trajectoire avec frottements » (JSON, comparé au simulateur du site)."""
import json

import numpy as np
from scipy.integrate import solve_ivp

C = 1.2 * np.pi * 0.11**2 / (2 * 0.43)


def vol(angle, v0, cd=0.25, vent=0.0, effet=0.0):
    """Centre du ballon en trois dimensions ; `effet` : coefficient de la force de côté (axe de rotation vertical)."""
    def f(t, u):
        r = np.array([u[3] - vent, u[4], u[5]])
        v = np.linalg.norm(r)
        cote = np.array([-r[2], 0, r[0]]) / np.hypot(r[0], r[2])
        a = -C * cd * v * r + C * effet * v**2 * cote
        return [*u[3:], a[0], a[1] - 9.81, a[2]]

    a = np.radians(angle)
    plans = [lambda t, u: u[0] - 9.15, lambda t, u: u[0] - 20]
    plans[1].terminal = True
    s = solve_ivp(f, (0, 5), [0, 0.11, 0, v0 * np.cos(a), v0 * np.sin(a), 0], events=plans, rtol=1e-9, atol=1e-11)
    m, b = s.y_events[0][0], s.y_events[1][0]
    return [round(float(q) + 0.0, 6) for q in (s.t_events[0][0], m[1], s.t_events[1][0], b[1], b[2], np.linalg.norm(b[3:]))]


grille = [{"angle": a, "v0": v, "vent": w, "r": vol(a, v, vent=w)} for a in (16, 18, 20, 22) for v in (19, 21, 23, 25) for w in (-4, 0, 4)]
retenu = [{"cd": cd, "vent": w, "effet": e, "r": vol(20.5, 21.5, cd, w, e)} for cd, w, e in
          [(0.25, 0, 0), (0.15, 0, 0), (0.2, 0, 0), (0.3, 0, 0), (0.5, 0, 0), (0.25, -4, 0), (0.25, 4, 0), (0.25, 0, 0.05), (0.25, 0, 0.1), (0.25, 0, 0.3)]]

# --- Nombres cités dans la leçon : vols calculés ensemble, en avançant en distance (RK4). ---
def ensemble(angle, v0, cd=0.25, vent=0.0, y0=0.11, masse=0.43, pousse=0.0, faute=None, n=(120, 140), bouts=(9.15, 10.85)):
    """Rend (hauteur au mur, hauteur au but, durée) ; `pousse` : poussée d'Archimède en newtons."""
    k = 1.2 * cd * np.pi * 0.11**2 / (2 * masse)

    def f(u):
        rx, vx, vy = u[2] - vent, u[2], u[3]
        r = np.hypot(rx, vy)
        ax, ay = -k * r * rx, -k * r * vy
        if faute == "carres":
            ax, ay = -k * vx**2, -k * vy**2
        if faute == "signe":
            ax, ay = -k * vx**2, -k * np.abs(vy) * vy
        return np.array([1 + 0 * vx, vy, ax, ay - 9.81 + pousse / masse]) / vx

    a, v0, *_ = np.broadcast_arrays(np.radians(np.asarray(angle, float)), np.asarray(v0, float), cd, vent)
    u, etapes = np.array([0 * a, 0 * a + y0, v0 * np.cos(a), v0 * np.sin(a)]), []
    for longueur, m in zip(bouts, n):
        h = longueur / m
        for _ in range(m):
            p = f(u)
            q = f(u + h / 2 * p)
            r = f(u + h / 2 * q)
            u = u + h / 6 * (p + 2 * q + 2 * r + f(u + h * r))
        etapes.append(u)
    if len(bouts) > 2:  # toutes les hauteurs demandées
        return [e[1] for e in etapes]
    return etapes[0][1], u[1], u[0]


def bon(m, b, t, duree=1.2):
    return (m >= 2.11) & (b >= 0.11) & (b <= 2.33) & (t <= duree)


def marges(angle, v0, duree=1.2, mur=2.11):
    """Marges devant le mur, la barre, le sol et la durée, en incertitudes types (1° et 0,5 m/s, premier ordre)."""
    c = ensemble(angle, v0)
    da = [(p - q) / 0.2 for p, q in zip(ensemble(np.add(angle, 0.1), v0), ensemble(np.add(angle, -0.1), v0))]
    dv = [(p - q) / 0.2 * 0.5 for p, q in zip(ensemble(angle, np.add(v0, 0.1)), ensemble(angle, np.add(v0, -0.1)))]
    um, ub, ut = (np.hypot(p, q) for p, q in zip(da, dv))
    return np.array([(c[0] - mur) / um, (2.33 - c[1]) / ub, (c[1] - 0.11) / ub, (duree - c[2]) / ut])


def choisir(duree=1.2, angles=np.arange(15, 27.01, 0.5), vitesses=np.arange(18, 28.01, 0.5)):
    A, V = np.meshgrid(angles, vitesses)
    m = marges(A, V, duree).min(axis=0)
    i = np.unravel_index(m.argmax(), m.shape)
    return [round(float(A[i]), 2), round(float(V[i]), 2), round(float(m[i]), 4)]


def bornes(valeurs, ok):
    v = np.asarray(valeurs)[ok]
    return [round(float(v.min()), 4), round(float(v.max()), 4)]


alea = np.random.default_rng(2026)
a, v = alea.normal(0, 1, 100000), alea.normal(0, 1, 100000)
tirages = [[round(float(p), 3) + 0.0, round(float(q), 3) + 0.0] for p, q in zip(a[:220], v[:220])]


def reussite(angle=20.5, v0=21.5, **air):
    """Pourcentages : réussite, mur, barre, sol, trop lent (sur les mêmes 100 000 tirages que 05-marge.py)."""
    m, b, t = ensemble(angle + a, v0 + 0.5 * v, n=(20, 20), **air)
    return [round(100 * float(np.mean(q)), 2) for q in (bon(m, b, t), m < 2.11, b > 2.33, b < 0.11, t > 1.2)]


# La case qui réussit le plus souvent, avec les 20 000 premiers tirages.
cases = [(q, w) for q in np.arange(19, 22.51, 0.5) for w in np.arange(20.5, 23.01, 0.5)]
parts = [float(np.mean(bon(*ensemble(q + a[:20000], w + 0.5 * v[:20000], n=(20, 20))))) for q, w in cases]
frequente = [float(q) for q in cases[int(np.argmax(parts))]]

A, V = np.meshgrid(np.arange(15, 25, 0.02), np.arange(19.5, 27.5, 0.02))
zone = bon(*ensemble(A, V, n=(40, 50)))
A2, V2 = np.meshgrid(np.arange(4, 84.01, 0.25), np.arange(16, 40.01, 0.25))
with np.errstate(all="ignore"):
    large = bon(*ensemble(A2, V2, n=(80, 100)))
cds, vents = np.arange(0.05, 0.6, 0.0005), np.arange(-6, 12, 0.005)

# Tir en cloche à 21,5 m/s : le disque du ballon ne touche pas la barre (12 cm d'épaisseur au plus).
angles = np.arange(68, 73, 0.01)
libre = np.ones_like(angles, bool)
suite = [19.5] + [0.005] * 160
for x, y in zip(np.cumsum(suite), ensemble(angles, 21.5, n=[600] + [1] * 160, bouts=suite)):
    libre &= np.hypot(x - np.clip(x, 20, 20.12), y - np.clip(y, 2.44, 2.56)) >= 0.11
cloche = libre & (lambda m, b, t: (m >= 2.11) & (b >= 0.11) & (b <= 2.33))(*ensemble(angles, 21.5, n=(300, 400)))
sommet = max(solve_ivp(lambda t, u: [*u[2:], -C * 0.25 * np.hypot(*u[2:]) * u[2], -9.81 - C * 0.25 * np.hypot(*u[2:]) * u[3]], (0, 2.5),
                       [0, 0.11, 21.5 * np.cos(np.radians(70)), 21.5 * np.sin(np.radians(70))], rtol=1e-9, max_step=0.01).y[1])


def au_but(angle=20.5, v0=21.5, **c):
    return round(float(ensemble(angle, v0, **c)[1]), 5)


etude = {
    "choix": {str(d): choisir(d) for d in (1.1, 1.2, 1.3)},
    "fin": choisir(1.2, np.arange(19, 22, 0.1), np.arange(20.5, 22.5, 0.1)),
    "marges": [round(float(q), 4) for q in marges(20.5, 21.5)],
    "margeMur220": round(float(marges(20.5, 21.5, mur=2.31)[0]), 4),
    "voisines": [round(float(marges(20, 21.5).min()), 4), round(float(marges(20.5, 21).min()), 4)],
    "reussite": {str(c): reussite(cd=c) for c in (0.15, 0.17, 0.2, 0.25, 0.3)},
    "caseFrequente": frequente,
    "reussiteVent": {str(w): reussite(vent=w)[0] for w in (-4, 4)},
    "reussiteAutres": {"25 sous 17.35": reussite(17.35, 25)[0], "21.5 sous 20": reussite(20, 21.5)[0], "21.3 sous 20.5": reussite(20.5, 21.3)[0]},
    "zone": {"vitesse": bornes(V, zone), "angle": bornes(A, zone), "hors": int(np.sum(large & ((V2 < 20.2) | (V2 > 26.6) | (A2 < 16.3) | (A2 > 23.6))))},
    "trainee": bornes(cds, bon(*ensemble(20.5, 21.5, cd=cds))),
    "vent": bornes(vents, bon(*ensemble(20.5, 21.5, vent=vents))),
    "cloche": {"angles": bornes(angles, cloche), "duree": round(float(ensemble(70, 21.5, n=(300, 400))[2]), 4), "sommet": round(float(sommet), 3)},
    "fautes": {"carres": au_but(20, 25, faute="carres"), "signe": au_but(20, 25, faute="signe"), "cd05": au_but(20, 25, cd=0.5), "depart0SansAir": au_but(20, 25, cd=0, y0=0)},
    "poussee": [round(au_but(*q, pousse=1.2 * 4 / 3 * np.pi * 0.11**3 * 9.81) - au_but(*q), 5) for q in ((20, 25), (20.5, 21.5))],
    "masse": [au_but(masse=0.41), au_but(masse=0.45)],
}
print(json.dumps({"grille": grille, "retenu": retenu, "tirages": tirages, "etude": etude}))
