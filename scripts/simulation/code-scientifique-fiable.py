"""Valeurs de référence de la leçon « Un code scientifique fiable ».

Écrites dans src/lib/simulateurs/references/code-scientifique-fiable.json par :
node scripts/verifier-code.mjs --ecrire code-scientifique-fiable
"""
import json
from math import cos, exp, isclose

import numpy as np
from scipy.integrate import solve_ivp

EXACT = 5 + 15 * exp(-1)


def piece(T, duree, dt, faute="", C=1.44e6, G=40):
    """Températures de la pièce, un pas après l’autre ; `faute` : défaut introduit exprès."""
    n = round(duree / dt) - (faute == "tour")
    Ts = [T]
    for _ in range(n):
        T = T - G * (T - (0 if faute == "dehors" else 5)) * dt * 3600 / C
        if faute == "arrondi":
            T = round(T, 1)
        if faute == "zero" and T < 0:
            T = 0
        Ts.append(T)
    return Ts


def tests(faute):
    """Vrai si le programme passe : solution exacte, cas limite, main, bilan d’énergie, symétrie."""
    Ts = piece(20, 10, 0.1, faute)
    sorti = sum(40 * (T - 5) * 0.1 * 3600 for T in Ts[:-1])
    miroir = piece(-10, 10, 0.1, faute)[-1]
    return {
        "exact": abs(Ts[-1] - EXACT) <= 0.05,
        "limite": isclose(piece(5, 10, 0.1, faute)[-1], 5, rel_tol=1e-9),
        "main": isclose(piece(20, 2, 1, faute)[-1], 17.15, rel_tol=1e-9),
        "bilan": isclose(sorti, 1.44e6 * (20 - Ts[-1]), rel_tol=1e-9),
        "symetrie": isclose(Ts[-1] - 5, 5 - miroir, rel_tol=1e-9),
    }


def fin(solution):
    return float(solution.y[0, -1])


def a(x, n=6):
    return round(float(x), n)


def tirer(graine):
    return np.random.default_rng(graine).normal(10.52, 0.2, size=10)


PAS = (1, 0.5, 0.1, 0.05, 0.01)
FAUTES = ("", "dehors", "tour", "arrondi", "zero")
froide = solve_ivp(lambda T, t: -(T - 5) / 10, (0, 10), [20])  # arguments échangés
ressort = [solve_ivp(lambda t, y: [y[1], -100 * y[0]], (0, d), [1, 0]) for d in (10, 20)]
bouffee = [solve_ivp(lambda t, T: (600 * (6 <= t < 7) - 40 * (T - 5)) / 400, (0, 10), [20], max_step=m) for m in (np.inf, 0.5)]
moyennes = [tirer(g).mean() for g in range(1000)]

print(json.dumps({
    "exact": a(EXACT, 9),
    "ecarts": [{"dt": dt, "juste": a(piece(20, 10, dt)[-1] - EXACT, 9), "fautif": a(piece(20, 10, dt, C=1.5e6)[-1] - EXACT, 9)} for dt in PAS],
    "limiteFautif": a(5 + 15 * exp(-1.44 / 1.5) - EXACT),
    "fautes": {f or "aucune": {"T": a(piece(20, 10, 0.1, f)[-1]), **tests(f)} for f in FAUTES},
    "repos": a(piece(5, 10, 0.1, "dehors")[-1]),
    "miroir": [a(piece(-10, 10, 0.1, f)[-1]) for f in ("", "zero")],
    "aveugle": [a(piece(20, 10, 0.1, G=4)[-1]), a(5 + 15 * exp(-0.1))],
    "secondes": a(piece(20, 36000, 0.1)[-1]),
    "echange": a(fin(froide), 4),
    "ressort": [[a(fin(s), 3), a(cos(10 * d), 3), a(s.y[1, -1] ** 2 / 2 + 50 * s.y[0, -1] ** 2, 2)] for s, d in zip(ressort, (10, 20))],
    "bouffee": {"pas": [a(t, 2) for t in bouffee[0].t], "defaut": a(fin(bouffee[0]), 3), "borne": a(fin(bouffee[1]), 2), "exact": a(EXACT + 15 * (exp(-0.3) - exp(-0.4)), 4)},
    "tirages": [{"graine": g, "valeurs": [a(v, 4) for v in tirer(g)], "moyenne": a(tirer(g).mean(), 4)} for g in (24, 25)],
    "graines": {"min": a(min(moyennes), 2), "max": a(max(moyennes), 2), "ecartType": a(np.std(moyennes), 3)},
}, indent=2, ensure_ascii=False))
