"""Valeurs de référence de la leçon « Événements discrets et files d’attente ». Dates et durées en minutes, service d’une minute en moyenne.
Une attente dépend de façon continue des tirages : un dernier bit différent ne change aucune valeur arrondie."""
import json
from fractions import Fraction as F
from math import exp, factorial, log, sqrt

import numpy as np

STUDENT, STUDENT38 = 2.0930240544, 2.0243941639  # 97,5 % à 19 et 38 degrés de liberté (scipy.stats.t.ppf), écrits ici pour ne pas charger SciPy


def attentes(a, s):
    """Un guichet, premier arrivé premier servi : une ligne par série, a = écarts avant chaque arrivée, s = durées de service."""
    w = np.zeros(a.shape)
    x = np.cumsum(s[..., :-1] - a[..., 1:], axis=-1)
    w[..., 1:] = x - np.minimum(np.minimum.accumulate(x, axis=-1), 0)
    return w


def erlang(c, charge):
    a = charge * c
    q = a**c / factorial(c) / (1 - charge)
    p = q / (sum(a**k / factorial(k) for k in range(c)) + q)
    return p, p / (c * (1 - charge))


out = {}

# 1. Les cinq clients faits à la main, en nombres entiers, sans échéancier : récurrence client par client.
arrive, duree = [1, 2, 4, 5, 9], [2, 3, 1, 2, 1]
debut, fin = [], []
for t, s in zip(arrive, duree):
    debut.append(max(t, fin[-1] if fin else 0))
    fin.append(debut[-1] + s)
aire = lambda T: sum(max(0, min(f, T) - t) for t, f in zip(arrive, fin))
out["main"] = {"debut": debut, "fin": fin, "attente": [d - t for d, t in zip(debut, arrive)], "total": [f - t for f, t in zip(fin, arrive)], "aire10": aire(10), "aire6": aire(6)}

# 2. M/M/1, M/M/c, Pollaczek-Khintchine : formules.
out["mm1"] = [[r, round(r / (1 - r), 6)] for r in (0.5, 0.8, 0.9, 0.95, 0.99)]
out["pi"] = [round(0.2 * 0.8**n, 4) for n in range(8)]
out["quantiles"] = [[r, q, round(max(0.0, log(r / (1 - q)) / (1 - r)), 2)] for r in (0.8, 0.95) for q in (0.5, 0.9, 0.95, 0.99)]
out["depasse"] = [[r, t, round(r * exp(-(1 - r) * t), 4)] for r in (0.8, 0.95) for t in (4, 5, 10, 19, 20)]
out["erlang"] = [[c, r, *(round(x, 4) for x in erlang(c, r))] for r in (0.8, 0.95) for c in (1, 2, 3, 4, 5, 10)]
out["erlang_table"] = [[c, *(round(x, 2) for x in erlang(c, 0.9))] for c in (1, 2, 5, 10, 20)]  # table 5.1 d’Adan et Resing

# 3. Variance de la moyenne de n attentes corrélées, M/M/1 : équation de Poisson résolue à la main (h = a·w² + b·w), en fractions exactes.
def longue(r):
    r = F(r)
    ecart = 1 / r - 1  # moyenne de (écart − service)
    m1, m2, m3 = (r * factorial(k) / (1 - r) ** k for k in (1, 2, 3))
    a = 1 / (2 * ecart)
    b = 2 * a / r
    variance = m2 - m1**2
    return variance, 2 * a * (m3 - m1 * m2) + 2 * b * variance - variance
# La même chose en une seule formule. Deux fractions de petit degré, égales en 30 points, sont la même fraction.
fermee = lambda r: r * (2 + 5 * r - 4 * r**2 + r**3) / (1 - r) ** 4
assert all(longue(F(k, 31))[1] == fermee(F(k, 31)) for k in range(1, 31))
out["longue"] = []
for r in ("1/2", "4/5", "9/10", "19/20"):
    v, s = longue(r)
    w = F(r) / (1 - F(r))
    # clients pour une marge à 95 % de 5 % de l’attente
    out["longue"].append([float(F(r)), float(round(v, 3)), float(round(s, 3)), round(float(s / v), 1), round(1.96**2 * float(s / (w / 20) ** 2), -3)])

g = np.random.default_rng(2026)
g2 = np.random.default_rng(2028)  # essais ajoutés, sans déplacer les tirages des autres paragraphes
# 4. Chauffe : essai pilote, 200 séries parties d’un guichet vide, moyennes par paquets de 100 clients.
out["pilote"] = {}
for r in (0.8, 0.95):
    w = attentes(g.exponential(1 / r, (200, 6000)), g.exponential(1.0, (200, 6000)))
    out["pilote"][str(r)] = [round(float(x), 2) for x in w.mean(0).reshape(-1, 100).mean(1)]
w = np.concatenate([attentes(g.exponential(1.25, (500, 1000)), g.exponential(1.0, (500, 1000))) for _ in range(8)])
out["depart_vide"] = [[int(i), round(float(w[:, i - 1 - i // 20 : i + i // 20].mean()), 1)] for i in (1, 10, 50, 100, 200, 500, 900)]

# 5. Une journée de 480 minutes qui s’ouvre vide : attente moyenne par client arrivé avant la fermeture.
out["journee"] = []
for r in (0.8, 0.95):
    total, clients = [], []
    for h in [g] + 10 * [g2]:
        a = h.exponential(1 / r, (4000, 640))
        ouvert = np.cumsum(a, axis=1) < 480
        total.append((attentes(a, h.exponential(1.0, a.shape)) * ouvert).sum(1))
        clients.append(ouvert.sum(1))
    total, clients = np.concatenate(total), np.concatenate(clients)
    out["journee"].append([r, round(float(total.sum() / clients.sum()), 1), *(round(float(x), 1) for x in np.quantile(total / clients, (0.1, 0.9)))])

# 6. Couverture des deux intervalles, sur d’autres tirages que ceux du programme.
def couverture(r, jetes, n, essais, series=20, g=g, garde=None):
    naif = repl = 0
    for _ in range(essais):
        w = attentes(g.exponential(1 / r, (series, jetes + n)), g.exponential(1.0, (series, jetes + n)))[:, jetes:]
        m = w.mean(1)
        e = abs(m.mean() - r / (1 - r))
        if garde is not None:
            garde.append(m)
        naif += e <= 1.96 * w.std() / sqrt(w.size)
        repl += e <= STUDENT * m.std(ddof=1) / sqrt(series)
    return [r, jetes, n, round(100 * int(naif) / essais, 1), round(100 * int(repl) / essais, 1)]
out["couverture"] = [couverture(0.8, 1000, 5000, 300), couverture(0.8, 0, 300, 2000), couverture(0.8, 1000, 300, 1000)]
# Après une chauffe trois fois plus longue, des séries de 300 clients restent trop courtes : leurs moyennes ont une loi penchée.
M = []
out["courtes"] = couverture(0.8, 3000, 300, 600, g=g2, garde=M)
M = np.concatenate(M)
out["courtes"].append(round(float(((M - M.mean()) ** 3).mean() / M.std() ** 3), 1))  # asymétrie : 0 pour une courbe en cloche
# La marge tirée de 20 séries de 5 000 clients est elle-même tirée au hasard : valeur exacte pour 100 000 clients, puis quantiles.
M = []
couverture(0.8, 1000, 5000, 600, g=g2, garde=M)
M = np.array(M)
out["marges"] = [round(1.96 * sqrt(x / 1e5), 2) for x in (24, 1976)] + [round(float(q), 2) for q in np.quantile(STUDENT * M.std(1, ddof=1) / sqrt(20), (0.05, 0.5, 0.95))]
# Erreur type d’une variance mesurée, en pour cent : elle tient compte d’une loi penchée.
erreur = lambda M: round(100 * sqrt((float(((M - M.mean()) ** 4).mean() / M.var() ** 2) - 1) / M.size), 1)
# Variance longue mesurée : n fois la variance des moyennes de séries de n clients, avec son erreur type en pour cent.
out["longue_mesuree"] = [[0.8, M.size, 5000, round(float(5000 * M.var(ddof=1)), -1), erreur(M)]]

# 7. Deux guichets, 1,6 client par minute : une file commune ou deux files choisies au hasard, avec les mêmes clients.
def deux(n=11000, R=20, jetes=1000):
    a, s, u = g.exponential(1 / 1.6, (n, R)), g.exponential(1.0, (n, R)), g.integers(0, 2, (n, R))
    V, U, k = np.zeros((R, 2)), np.zeros((R, 2)), np.arange(R)
    W = np.zeros((2, R))
    for i in range(n):
        V, U = np.maximum(V - a[i][:, None], 0), np.maximum(U - a[i][:, None], 0)
        j = V.argmin(1)
        if i >= jetes:
            W += V[k, j], U[k, u[i]]
        V[k, j] += s[i]
        U[k, u[i]] += s[i]
    return W / (n - jetes)
W = deux()
d = W[1] - W[0]
marge = lambda x: STUDENT * x.std(ddof=1) / sqrt(20)
out["deux"] = {
    "series": [[round(float(x), 2) for x in l] for l in W],
    "commune": [round(float(W[0].mean()), 2), round(float(marge(W[0])), 2)],
    "separees": [round(float(W[1].mean()), 2), round(float(marge(W[1])), 2)],
    "ecart": [round(float(d.mean()), 2), round(float(marge(d)), 2)],
    "ecart_sans": round(float(STUDENT38 * sqrt((W[0].var(ddof=1) + W[1].var(ddof=1)) / 20)), 2),
    "rho": round(float(np.corrcoef(W)[0, 1]), 2),
}

# La file la plus courte à l’arrivée (en nombre de personnes ; au hasard si elles sont égales).
def courte(n):
    a, s, u = (x.tolist() for x in (g.exponential(1 / 1.6, n), g.exponential(1.0, n), g.random(n)))
    files, t, total = [[], []], 0.0, 0.0
    for i in range(n):
        t += a[i]
        for f in files:
            while f and f[0] <= t:
                f.pop(0)
        x, y = len(files[0]), len(files[1])
        f = files[0 if x < y or (x == y and u[i] < 0.5) else 1]
        d = f[-1] if f else t
        total += d - t
        f.append(d + s[i])
    return total / n
# La même par le calcul : chaîne de Markov sur (i, j), nombres de personnes, i ≥ j, coupée à 40 personnes par file.
def courte_exacte(N=40):
    E = [(i, j) for i in range(N + 1) for j in range(i + 1)]
    k = {e: a for a, e in enumerate(E)}
    A = np.zeros((len(E), len(E)))
    def saut(e, i, j, taux):
        A[k[max(i, j), min(i, j)], k[e]] += taux
        A[k[e], k[e]] -= taux
    for i, j in E:
        if j < N:
            saut((i, j), i, j + 1, 1.6)
        if i:
            saut((i, j), i - 1, j, 1.0)
        if j:
            saut((i, j), i, j - 1, 1.0)
    A[-1] = 1.0
    p = np.linalg.solve(A, np.eye(len(E))[-1])
    return sum(x * (i + j) for x, (i, j) in zip(p.tolist(), E)) / 1.6 - 1
out["courte"] = [round(courte(400_000), 2), round(courte_exacte(), 3)]

# 8. Little sur une durée finie : 0,8 client par minute, un guichet, arrêt net à T.
out["fini"] = []
for T in (480, 4800, 48000):
    n = int(T * 0.8 * 1.1 + 200)
    a, s = g.exponential(1.25, n), g.exponential(1.0, n)
    t = np.cumsum(a)
    f = t + attentes(a, s) + s
    ici = t < T
    L, lam, W = (np.minimum(f, T) - t)[ici].sum() / T, ici.sum() / T, (f - t)[ici].mean()
    out["fini"].append([T, round(float(L), 2), round(float(lam * W), 2), int((ici & (f > T)).sum())])

# 9. Ce que donne v = écart type / moyenne sur 200 durées vraiment exponentielles.
x = g.exponential(1.0, (20000, 200))
v = x.std(1, ddof=1) / x.mean(1)
out["v200"] = [round(float(q), 2) for q in np.quantile(v, (0.025, 0.975))]
# Même question pour la part des durées au-delà de deux moyennes (en %), puis relevés rejetés à tort par l’un ou l’autre contrôle (en %).
longs = (x > 2 * x.mean(1, keepdims=True)).sum(1)
b = [int(q) for q in np.quantile(longs, (0.025, 0.975), method="inverted_cdf")]
out["longs200"] = [q / 2 for q in b]
out["rejets"] = round(100 * float(((v < 0.87) | (v > 1.15) | (longs < b[0]) | (longs > b[1])).mean()), 1)

# 10. Le générateur du simulateur, refait en Python : mêmes tirages, mêmes attentes.
def generateur(graine):
    a = graine
    def tirer():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return tirer
out["simulateur"] = []
for lam in (0.8, 0.95, 1.1, 1.6, 1.9):
    for c in (1, 2, 3):
        h, libre, t, total = generateur(2026), [0.0] * c, 0.0, 0.0
        for _ in range(3000):
            t -= log(1 - h()) / lam
            k = libre.index(min(libre))
            d = max(t, libre[k])
            total += d - t
            libre[k] = d - log(1 - h())
        out["simulateur"].append([lam, c, round(total / 3000, 6)])

print(json.dumps(out, ensure_ascii=False, indent=1))
