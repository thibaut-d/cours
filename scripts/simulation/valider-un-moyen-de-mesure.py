"""Valeurs de référence de la leçon « Valider un moyen de mesure, MSA et Gage R&R » : simulateur et nombres des cartes.

Écrites dans src/lib/simulateurs/references/valider-un-moyen-de-mesure.json par :
node scripts/verifier-code.mjs --ecrire valider-un-moyen-de-mesure
Autre méthode que celle du site et des programmes : les sommes de carrés viennent des totaux (NIST, 7.4.3.8), pas des moyennes ;
le kappa vient d’un tableau de comptes.
"""
import json

import numpy as np
from scipy.stats import chi2, f, norm

GRAINE = 2026


def carres_moyens(y):
    """Carrés moyens P, O, PO, r par la méthode des totaux ; `y` finit par (pièces, opérateurs, répétitions)."""
    p, o, r = y.shape[-3:]
    cm = y.sum((-3, -2, -1)) ** 2 / (p * o * r)
    sp = (y.sum((-2, -1)) ** 2).sum(-1) / (o * r) - cm
    so = (y.sum((-3, -1)) ** 2).sum(-1) / (p * r) - cm
    cases = (y.sum(-1) ** 2).sum((-2, -1)) / r
    spo = cases - cm - sp - so
    sr = (y**2).sum((-3, -2, -1)) - cases
    return np.array([sp / (p - 1), so / (o - 1), spo / ((p - 1) * (o - 1)), sr / (p * o * (r - 1))])


def parts(M, p, o, r):
    return np.array([(M[0] - M[2]) / (o * r), (M[1] - M[2]) / (p * r), (M[2] - M[3]) / r, M[3]])


def bilan(v):
    """Écart type de la mesure (µm), part de la variation totale (%), part de la tolérance (%)."""
    w = np.maximum(v, 0)
    m = w[1] + w[2] + w[3]
    return np.sqrt(m), 100 * np.sqrt(m / (m + w[0])), 100 * 6 * np.sqrt(m) / 120


def etudes(g, sP, sO, sPO, sr, p=10, o=3, r=3, N=None):
    n = () if N is None else (N,)
    a, b, c, d = (g.normal(size=n + t) for t in ((p, 1, 1), (1, o, 1), (p, o, 1), (p, o, r)))
    return 15 + sP * a + sO * b + sPO * c + sr * d


a4 = lambda x: [round(float(v), 4) for v in np.ravel(x)]
a2 = lambda x: [round(float(v), 2) for v in np.ravel(x)]

petit = np.array([[[-8, -10], [-9, -5]], [[1, 5], [12, 10]], [[13, 11], [19, 21]]], float)
Mp = carres_moyens(petit)
vp = parts(Mp, 3, 2, 2)

simulateur = []
for sP in (4, 12, 30):
    for sO in (0, 1.5, 6):
        y = np.round(etudes(np.random.default_rng(GRAINE), sP, sO, 1, 2))
        M = carres_moyens(y)
        v = parts(M, 10, 3, 3)
        simulateur.append(dict(pieces=sP, operateurs=sO, M=a4(M), v=a4(v), bilan=a4(bilan(v))))

y = np.round(etudes(np.random.default_rng(GRAINE), 12, 1.5, 1, 2))
M = carres_moyens(y)

# Intervalles à 95 % : chaque carré moyen, ddl · M / khi-deux, tiré 200 000 fois.
ddl = (9, 2, 18, 60)


def tirages(M, g, N):
    v = np.maximum(parts([k * m / g.chisquare(k, N) for k, m in zip(ddl, M)], 10, 3, 3), 0)
    m = v[1] + v[2] + v[3]
    return np.sqrt(v[0]), np.sqrt(v[1]), np.sqrt(m), 100 * np.sqrt(m / (m + v[0])), 5 * np.sqrt(m)


g = np.random.default_rng(GRAINE + 1)
bandes = tirages(M, g, 200_000)
intervalles = [a2(np.quantile(t, [0.025, 0.975])) for t in bandes]
contribution = a2(np.quantile(bandes[3], [0.025, 0.975]) ** 2 / 100)


def reussite(g, sO, sPO):
    """Part de 1 000 études dont l’intervalle contient la vraie valeur : axes, opérateurs, mesure, variation, tolérance."""
    m = sO**2 + sPO**2 + 4
    vrai, dedans = (12, sO, m**0.5, 100 * (m / (144 + m)) ** 0.5, 5 * m**0.5), np.zeros(5)
    for _ in range(1000):
        t = tirages(carres_moyens(np.round(etudes(g, 12, sO, sPO, 2))), g, 2000)
        dedans += [b <= x <= h for (b, h), x in zip([np.quantile(u, [0.025, 0.975]) for u in t], vrai)]
    return a2(dedans / 1000)


couverture = reussite(g, 1.5, 1)
sans_effet = reussite(np.random.default_rng(GRAINE + 2), 0, 0)

# Refaire l’étude : verdicts, avec les écarts types du petit essai.
# Clé : opérateurs x répétitions.
refaire = {}
for o, r in ((2, 3), (3, 3), (3, 10), (5, 3), (10, 3)):
    v = parts(carres_moyens(etudes(np.random.default_rng(GRAINE + 10 * o + r), 12, 4, 2, 2, o=o, r=r, N=20_000)), 10, o, r)
    _, tot, tol = bilan(v)
    refaire[f"{o}x{r}"] = a2([*np.quantile(np.sqrt(np.maximum(v[1], 0)), [0.025, 0.975]), 100 * np.mean(tot > 30), 100 * np.mean(tol > 30)])

# D’autres tirages pour le simulateur et la grande étude : verdicts à 4 et 30 µm, estimations aussi basses que les nôtres.
g = np.random.default_rng(GRAINE + 3)
tirage4, tirage30 = (bilan(parts(carres_moyens(np.round(etudes(g, s, 1.5, 1, 2, N=20_000))), 10, 3, 3))[1] for s in (4, 30))
v = parts(carres_moyens(np.round(etudes(g, 12, 1.5, 1, 2, N=20_000))), 10, 3, 3)
ecarts = np.sqrt(np.maximum(v, 0))
nos = np.sqrt(np.maximum(parts(M, 10, 3, 3), 0))
retirages = dict(plus30a4=float(np.mean(tirage4 > 30)), moins10a30=float(np.mean(tirage30 < 10)),
                 operateurs_bas=float(np.mean(ecarts[1] <= nos[1])), couple_bas=float(np.mean(ecarts[2] <= nos[2])))

# Un instrument qui dérive de 6 µm pendant les 90 lectures, selon l’ordre ; moyennes de 20 000 études.
N, t = 20_000, np.linspace(0, 6, 90)
derive = {}
for ordre in ("blocs", "hasard"):
    g = np.random.default_rng(GRAINE)
    y0 = etudes(g, 12, 1.5, 1, 2, N=N)
    if ordre == "blocs":
        d = np.stack([g.permuted(np.tile(t[30 * j : 30 * j + 30], (N, 1)), axis=1).reshape(N, 10, 3) for j in range(3)], axis=2)
    else:
        d = g.permuted(np.tile(t, (N, 1)), axis=1).reshape(N, 10, 3, 3)
    derive[ordre] = a2(np.sqrt(np.mean(parts(carres_moyens(y0 + d), 10, 3, 3), axis=1)))  # racine de la variance moyenne
# Un opérateur qui se souvient : les lectures 2 et 3 sont tirées à mi-chemin de la première.
z = 2 * np.random.default_rng(GRAINE).normal(size=(200_000, 3))
z[:, 1:] = (z[:, 1:] + z[:, :1]) / 2
souvenir = round(float(np.sqrt(np.mean(np.var(z, axis=1, ddof=1)))), 2)
# Sans interaction : part des études qui donnent un σ_PO² négatif.
sans = parts(carres_moyens(etudes(np.random.default_rng(GRAINE), 12, 1.5, 0, 2, N=N)), 10, 3, 3)


def kappa(t):
    t = np.array(t, float)
    n = t.sum()
    po, pe = np.trace(t) / n, float(t.sum(0) @ t.sum(1)) / n**2
    return [po, pe, (po - pe) / (1 - pe)]


def juges(d, vus=0.9, fausses=0.03):
    """Tableau attendu (rejets d’abord) de deux juges indépendants pour une pièce donnée."""
    q, w = np.array([vus, 1 - vus]), np.array([fausses, 1 - fausses])
    return d * np.outer(q, q) + (1 - d) * np.outer(w, w)


cp = lambda s, mu=15: [120 / (6 * s), (60 - mu) / (3 * s)]
cartes = dict(
    petit=dict(M=a4(Mp), v=a4(vp), bilan=a4(bilan(vp))),
    ecarts=a4(np.sqrt(np.maximum(parts(M, 10, 3, 3), 0))),
    F=a4([M[1] / M[2], f.sf(M[1] / M[2], 2, 18), M[0] / M[2], M[2] / M[3], f.sf(M[2] / M[3], 18, 60), f.ppf(0.95, 2, 18)]),
    puissance=a4(f.sf(f.ppf(0.95, 2, 18) * 7 / (7 + 30 * 2.25), 2, 18)),
    petitF=a4([f.sf(9, 1, 2)]),
    decale=a4(bilan(parts(carres_moyens(y + 40), 10, 3, 3))),
    intervalles=intervalles,
    contribution=contribution,
    couverture=couverture,
    sans_effet=sans_effet,
    retirages=retirages,
    fisher=a4(f.ppf([0.5, 0.025, 0.975], 2, 18)),
    refaire=refaire,
    derive=derive,
    souvenir=souvenir,
    negatif=a2([100 * np.mean(sans[2] < 0), 100 * f.cdf(1, 18, 60)]),
    khi2=a4([2 / chi2.ppf(0.975, 2), 2 / chi2.ppf(0.025, 2)]),
    capabilite=dict(vraie=a4(cp(12)), micrometre=a4(cp(np.hypot(12, bilan(parts(M, 10, 3, 3))[0]))), coulisse=a4(cp(15)), dehors=a2(1e6 * norm.sf([3.75, 3.0]))),
    kappa=dict(exemple=a4(kappa([[70, 10], [30, 90]])), rares=[a4([*kappa(juges(d)), juges(d)[0, 0] / juges(d)[0].sum()]) for d in (0.5, 0.2, 0.02)],
               ensemble=a4(kappa([[12, 0], [0, 188]])), expert=a4(kappa([[12, 0], [8, 180]]))),
)
print(json.dumps(dict(simulateur=simulateur, etude=[int(v) for v in y.ravel()], cartes=cartes), ensure_ascii=False, indent=1))
