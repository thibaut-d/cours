"""Valeurs de référence de la leçon « Plans d’expériences » : simulateur, données fabriquées et nombres des cartes.

Écrites dans src/lib/simulateurs/references/plans-d-experiences.json par :
node scripts/verifier-code.mjs --ecrire plans-d-experiences
Autre méthode que celle des programmes : effets et marges par les équations normales, optimum par maximisation numérique.
"""
import json
from itertools import combinations, product

import numpy as np
from scipy.optimize import minimize
from scipy.stats import t as student

SIGMA = 2.0


def pain(T, t, eau=0, petrissage=0):
    """Hauteur vraie, en mm. Eau et pétrissage en écriture −1, +1 ; le sel et la chaleur du four n’agissent pas."""
    a, b = (np.asarray(T, float) - 21) / 3, (np.asarray(t, float) - 132) / 30
    creux = 0.5 * (a + b) ** 2 / 2 + 0.5 * (b - a) ** 2 / 2 / 8.4
    return 40 + 80 * np.exp(-creux) + 3 * eau + 1 * petrissage


def r(v, n=3):
    return [r(x, n) for x in v] if np.ndim(v) else round(float(v), n) + 0.0


def ajuster(A, y):
    return np.linalg.solve(A.T @ A, A.T @ y)


# --- Carte du simulateur et carré fait à la main
Ts, ts = [19, 22, 25, 28, 31], [30, 60, 90, 120, 150]
carte = [[pain(T, t) for T in Ts] for t in ts]
carre = np.round([pain(22, 60), pain(28, 60), pain(22, 120), pain(28, 120)])
D = np.array([(1, a, b, a * b) for b in (-1, 1) for a in (-1, 1)])
theta = ajuster(D, carre)

# --- Précision à seize pains (variance des effets, en unités de σ²)
un = np.array([[1, *(i == j for j in range(6))] for i in [-1] * 4 + [k for k in range(6) for _ in (0, 1)]], float)
var_un = np.linalg.inv(un.T @ un)[1:, 1:].diagonal()

# --- Les seize pains, en deux jours, et les six du milieu
base = np.array([p[::-1] for p in product((-1, 1), repeat=4)])
x1, x2, x3, x4 = base.T
X = np.column_stack([x1, x2, x3, x4, x1 * x2 * x3, x2 * x3 * x4])
jour2 = (x1 * x2 * x4 > 0).astype(int)
g = np.random.default_rng(2026)
h = np.round(pain(25 + 3 * x1, 90 + 30 * x2, x3, x4) - 6 * jour2 + SIGMA * g.normal(size=16))
milieu = np.round(pain(25, 90) - 6 * np.repeat([0, 1], 3) + SIGMA * g.normal(size=6)).reshape(2, 3)
s = np.sqrt((milieu.var(axis=1, ddof=1)).mean())
noms = ["1", "2", "3", "4", "5", "6", "12", "13", "14", "15", "16", "24", "26", "134", "124"]
col = {n: np.prod([X[:, int(k) - 1] for k in n], axis=0) for n in noms}
A = np.column_stack([np.ones(16)] + [col[n] for n in noms])
effets = 2 * ajuster(A, h)[1:]
u = 2 * s * np.sqrt(np.linalg.inv(A.T @ A)[1, 1])
z = np.random.default_rng(1)
T14 = np.abs(z.normal(size=(200_000, 14))) / np.sqrt(z.chisquare(4, 200_000) / 4)[:, None]
q, q14 = student.ppf(0.975, 4), student.ppf(1 - 0.025 / 14, 4)

# --- La paire qui sépare : même pâte, seul le sel change
paire = np.round(pain(22, 120, 1, 1) + SIGMA * np.random.default_rng(2029).normal(size=2))

# --- Dérive de 0,6 mm par pain
d = 0.6 * np.arange(16)
G = np.random.default_rng(3)
melange = np.array([G.permutation(d) @ x4 / 8 for _ in range(20_000)])

# Les deux premiers tirages du programme 03, remis dans l’ordre de cuisson : 1 si le pétrissage est long.
P = np.random.default_rng(2026)
rangs = [np.rint(P.permutation(d) / 0.6).astype(int) for _ in range(2)]
tirages = [[int(x4[np.flatnonzero(k == i)[0]] > 0) for i in range(16)] for k in rangs]
faux2 = [(0.6 * k) @ x4 / 8 for k in rangs]
# Ordre de cuisson de chaque jour, tiré au hasard
O = np.random.default_rng(4)
ordres = [O.permutation(np.flatnonzero(jour2 == j)).tolist() for j in (0, 1)]

# --- Plans composites centrés (eau au niveau haut)
Z = np.array([(-1, -1), (1, -1), (-1, 1), (1, 1), (-1.4, 0), (1.4, 0), (0, -1.4), (0, 1.4), (0, 0), (0, 0), (0, 0)])
Q = np.column_stack([np.ones(11), Z, Z[:, 0] * Z[:, 1], Z**2])


def ligne(z):
    return np.array([1, z[0], z[1], z[0] * z[1], z[0] ** 2, z[1] ** 2])


def vrais(T, t):
    return pain(T + 2 * Z[:, 0], t + 20 * Z[:, 1], 1)


def surface(T, t, y):
    c = ajuster(Q, y)
    H = np.array([[2 * c[4], c[3]], [c[3], 2 * c[5]]])
    grad = lambda v: c[1:3] + H @ v
    plat = minimize(lambda v: np.sum(grad(v) ** 2), [0, 0], jac=lambda v: 2 * H @ grad(v), tol=1e-14).x
    ou = (T + 2 * plat[0], t + 20 * plat[1])
    return {"essais": r(y, 0), "theta": r(c), "lambda": r(np.linalg.eigvalsh(H), 2), "z": r(plat, 2), "distance": r(np.hypot(*plat), 2), "ou": r(ou, 1),
            "prevu": r(ligne(plat) @ c, 1), "vrai": r(pain(*ou, 1), 1), "S": r(np.sum((y - Q @ c) ** 2), 2)}


plans = {}
for (T, t), graine in {(22, 120): 2027, (22, 90): 2030, (30, 90): 2031}.items():
    plans[f"{T}-{t}"] = surface(T, t, np.round(vrais(T, t) + SIGMA * np.random.default_rng(graine).normal(size=11)))

# --- Prévision et confirmation à 21 °C et 131 min
bon = plans["22-120"]
s_commun = np.sqrt((4 * s**2 + bon["S"]) / 9)
a = ligne([-0.5, 0.55])
prevu = a @ np.array(bon["theta"])
levier = a @ np.linalg.inv(Q.T @ Q) @ a
marge = student.ppf(0.975, 9) * s_commun * np.sqrt(1 / 3 + levier)
confirmation = np.round(pain(21, 131, 1) + SIGMA * np.random.default_rng(2028).normal(size=3))


def refaire(T, t, n=40_000):
    """Même plan, autres hasards : place du point plat, signes des valeurs propres, vraie hauteur."""
    y = np.round(vrais(T, t) + SIGMA * np.random.default_rng(9).normal(size=(n, 11)))
    c = ajuster(Q, y.T).T
    H = np.stack([np.stack([2 * c[:, 4], c[:, 3]], -1), np.stack([c[:, 3], 2 * c[:, 5]], -1)], -2)
    l = np.linalg.eigvalsh(H)
    p = np.linalg.solve(H, -c[:, 1:3, None])[..., 0]
    return l, p, pain(T + 2 * p[:, 0], t + 20 * p[:, 1], 1)


l, p, v = refaire(22, 120)
# Zone des essais : un cercle, et non un carré ; le point (1,3 ; 1,3) serait plus loin que tous les pains.
dedans = (l < 0).all(1) & (np.hypot(*p.T) <= np.sqrt(2))
leviers = [ligne(v) @ np.linalg.inv(Q.T @ Q) @ ligne(v) for v in ([1, 1], [1.3, 1.3])]
l2, p2, _ = refaire(22, 90)
l3, _, _ = refaire(30, 90)

# --- La marge de confirmation avec d’autres hasards : pains du milieu, plan composite et trois pains neufs
K, n = np.random.default_rng(11), 40_000
m6 = np.round(pain(25, 90) + SIGMA * K.normal(size=(n, 2, 3)))
Y = np.round(vrais(22, 120) + SIGMA * K.normal(size=(n, 11)))
C = ajuster(Q, Y.T).T
S = np.sum((Y - C @ Q.T) ** 2, axis=1)
sc = np.sqrt((4 * m6.var(axis=2, ddof=1).mean(1) + S) / 9)
marges = student.ppf(0.975, 9) * sc * np.sqrt(1 / 3 + levier)
neufs = np.round(pain(21, 131, 1) + SIGMA * K.normal(size=(n, 3))).mean(1)
autres = {"marge": r(np.median(marges), 2), "marges": r(np.quantile(marges, [0.025, 0.975]), 1),
          "s": r(np.median(sc), 2), "s_petit": r(np.mean(sc <= s_commun + 1e-9), 3), "residus_petits": r(np.mean(S <= bon["S"] + 0.01), 4),
          "couverture": r(np.mean(np.abs(neufs - C @ a) <= marges), 3), "celle_ci": r(np.mean(np.abs(neufs - prevu) <= marge), 2),
          "autre_jour": r(np.mean(np.abs(neufs - 6 - prevu) <= marge), 3)}

print(json.dumps({
    "carte": r(carte), "carre": r(carre, 0), "theta": r(theta),
    "precision": {"un": r(var_un), "plan": 4 / 16},
    "plan": {"X": X.tolist(), "jour2": jour2.tolist(), "h": r(h, 0), "milieu": r(milieu, 0), "s": r(s), "u": r(u),
             "marges": r([q * u, q14 * u]), "effets": dict(zip(noms, r(effets))), "moyennes": r([h.mean(), milieu.mean()]),
             "alias": sorted("=".join(f"{i + 1}{j + 1}" for i, j in combinations(range(6), 2) if (X[:, i] * X[:, j] == k).all())
                             for k in {tuple(X[:, i] * X[:, j]) for i, j in combinations(range(6), 2)}),
             "fausses_alarmes": r([np.mean((T14 > q).any(1)), np.mean((T14 > q14).any(1))], 2)},
    "petrissage": {"bornes": r(effets[3] + np.array([-1, 1]) * q * u), "p": r(2 * student.sf(effets[3] / u, 4))},
    "paire": r(paire, 0),
    "chute": {"attendue": r(-effets[6], 2), "ecart": r(np.sqrt(2) * SIGMA, 2)},
    "ordres": ordres,
    "derive": {"tirages": tirages, "faux": r(faux2, 3), "ordre": r([d @ X[:, i] / 8 for i in range(6)]), "hasard": r(melange.std(), 2),
               "theorie": r(np.sqrt(4 / 16 * d.var(ddof=1)), 3),
               "total": r(np.sqrt(4 / 16 * (SIGMA**2 + d.var(ddof=1))), 3)},
    "plans": plans,
    "confirmation": {"essais": r(confirmation, 0), "prevu": r(prevu, 2), "marge": r(marge, 2), "s": r(s_commun, 2), "vrai": r(pain(21, 131, 1), 1), "levier": r(levier), "autres": autres},
    "leviers": r(leviers, 2),
    "refaire": {"dedans": r(dedans.mean(), 2), "T": r(22 + 2 * np.quantile(p[dedans, 0], [0.025, 0.975]), 1),
                "t": r(120 + 20 * np.quantile(p[dedans, 1], [0.025, 0.975]), 0), "vrai": r(np.quantile(v[dedans], [0.025, 0.5]), 1),
                "hors": r((np.hypot(*p2.T) > np.sqrt(2)).mean(), 2), "col": r((l3[:, 0] * l3[:, 1] < 0).mean(), 2)},
}, ensure_ascii=False, indent=1))
