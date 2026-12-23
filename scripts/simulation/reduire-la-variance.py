"""Valeurs de référence de la leçon « Réduire la variance » : simulateur et nombres des cartes.

Écrites dans src/lib/simulateurs/references/reduire-la-variance.json par :
node scripts/verifier-code.mjs --ecrire reduire-la-variance
Les estimations du simulateur viennent d’un autre générateur : on compare des écarts types, pas des tirages.
La probabilité de l’événement rare est calculée par intégration, sans tirage. Les graines ne sont pas choisies d’après le résultat.
"""
import json
import warnings

import numpy as np
from scipy.integrate import quad
from scipy.special import erf, ndtri
from scipy.stats import f as fisher
from scipy.stats import norm, qmc
from scipy.stats import t as student

warnings.filterwarnings("ignore", message="The balance properties")  # 100 points de Sobol, exprès
C = 400.0


def janvier(G, T_d, Q, consigne=20.0):
    """Facture de janvier (€), heure par heure, un jour type après un jour de mise en route."""
    T, E = np.full(np.shape(G), consigne), 0.0
    for t in range(48):
        libre = T + (4 * Q * (10 <= t % 24 < 16) - G * (T - T_d - 4 * np.cos(np.pi * (t - 15) / 12))) / C
        E = E + (t >= 24) * C * np.maximum(0, consigne - libre)
        T = np.maximum(consigne, libre)
    return 0.006 * E


def janvier_fin(G, T_d, Q, dt=0.01):
    """Même pièce, pas de 36 s et refroidissement exact entre deux instants."""
    T, E, a = 20.0, 0.0, np.exp(-G * dt / C)
    for k in range(round(48 / dt)):
        t = (k + 0.5) * dt
        eq = T_d + 4 * np.cos(np.pi * (t - 15) / 12) + (4 * Q if 10 <= t % 24 < 16 else 0) / G
        libre = eq + (T - eq) * a
        if libre < 20:
            E += (t >= 24) * G * (20 - eq) * dt
        T = max(20.0, libre)
    return 0.006 * E


simple = lambda G, T_d, Q: 0.144 * (G * (20 - T_d) - Q)
signee = lambda G, T_d, Q: 0.024 * (G * (20 - T_d) - Q)
mi_saison = lambda G, T_d, Q: np.abs(signee(G, T_d, Q))


def entrees(u, m=5.0, s=1.5):
    u = np.clip(u, 1e-12, 1 - 1e-12)
    return 40 + 4 * ndtri(u[..., 0]), m + s * ndtri(u[..., 1]), 100 + 200 * u[..., 2]


def grille(N):
    """Moyenne sur les trois lois par points de Gauss (deux cloches) et milieux (rectangle)."""
    z, w = np.polynomial.hermite_e.hermegauss(N)
    q = (np.arange(N) + 0.5) / N
    a, b, c = np.meshgrid(z, z, q, indexing="ij")
    return (a, b, c), (w[:, None, None] * w[None, :, None] / w.sum() ** 2 / N) * np.ones(N)


(a, b, c), W = grille(40)
E = lambda y: float(np.sum(W * y))
X, X_ = (40 + 4 * a, 5 + 1.5 * b, 100 + 200 * c), (40 - 4 * a, 5 - 1.5 * b, 300 - 200 * c)
Y, Y_, M = janvier(*X), janvier(*X_), simple(*X)
mu = E(Y)
var = E((Y - mu) ** 2)
s = var**0.5
cov = lambda y, m: E((y - E(y)) * (m - E(m)))
rho_paire = cov(Y, Y_) / var
b_opt, rho = cov(Y, M) / cov(M, M), cov(Y, M) / (var * cov(M, M)) ** 0.5
A, B = janvier(0.9 * X[0], X[1], X[2]), janvier(*X, consigne=19.0)
poids = W.sum(axis=(1, 2)), W.sum(axis=(0, 2)), W.sum(axis=(0, 1))
effets = [np.sum(W * Y, axis=ax) / p for ax, p in zip(((1, 2), (0, 2), (0, 1)), poids)]
parts = [float(np.sum(p * (e - mu) ** 2) / var) for p, e in zip(poids, effets)]

rng = [np.random.default_rng(2026 + k) for k in range(12)]


def tirer(nom, K, n, r, d=3):
    if nom == "hasard":
        return r.random((K, n, d))
    if nom == "opposes":
        u = r.random((K, n // 2, d))
        return np.concatenate([u, 1 - u], axis=1)
    if nom == "latin":
        return (r.permuted(np.broadcast_to(np.arange(n)[None, :, None], (K, n, d)), axis=1) + r.random((K, n, d))) / n
    if nom == "strates":
        u = r.random((K, n, d))
        u[..., 1] = (np.arange(n) + u[..., 1]) / n
        return u
    return np.stack([qmc.Sobol(d, rng=r).random(n) for _ in range(K)])


def controle(y, m, centre):
    dm = m - m.mean(axis=1, keepdims=True)
    b = (dm * y).sum(axis=1) / (dm**2).sum(axis=1)
    return y.mean(axis=1) - b * (m.mean(axis=1) - centre), b, dm


# Simulateur : écart type d’une estimation (racine de l’erreur quadratique autour de la moyenne des essais).
simulateur = []
for p, (f, m, sd, g, centre) in enumerate(((janvier, 5, 1.5, simple, 57.6), (mi_saison, 15, 4, signee, 0.0)), 1):
    for n in (16, 64, 256):
        ecarts = []
        for k, nom in enumerate(("hasard", "opposes", "controle", "latin", "sobol")):
            x = entrees(tirer("hasard" if nom == "controle" else nom, 1000 if n < 256 else 400, n, rng[k]), m, sd)
            y = f(*x)
            e = controle(y, g(*x), centre)[0] if nom == "controle" else y.mean(axis=1)
            ecarts.append(float(f"{e.std(ddof=1):.3g}"))
        simulateur.append(dict(probleme=p, n=n, ecarts=ecarts))

# Mi-saison : gain des tirages opposés, si la moyenne dehors est au creux du U (15 °C) ou à côté (14 °C).
gain_u = []
for m in (15, 14):
    u = rng[10].random((400_000, 3))
    gain_u.append([m, round(1 / (1 + float(np.corrcoef(mi_saison(*entrees(u, m, 4.0)), mi_saison(*entrees(1 - u, m, 4.0)))[0, 1])), 2)])

points = [[40, 5, 200], [44, 3.5, 150], [36, 6.5, 250], [30, 9, 290], [50, 0, 110]]
modele = [p + [round(float(janvier(*map(float, p))), 6), round(float(simple(*p)), 6)] for p in points]

# Suite du chapitre 2 : biais du coefficient estimé sur les mêmes tirages.
biais = []
for n, K in ((10, 20000), (20, 10000), (100, 5000)):
    x = rng[5].normal(40, 4, (K, n)), rng[5].normal(5, 1.5, (K, n)), rng[5].uniform(100, 300, (K, n))
    y, m = janvier(*x), simple(*x)
    e, bb, dm = controle(y, m, 57.6)
    r = y - y.mean(axis=1, keepdims=True) - bb[:, None] * dm
    marge = 1.96 * np.sqrt((r**2).sum(axis=1) / (n - 1) / n)
    biais.append([n, round(float(e.mean() - mu), 2), round(float(e.std()), 2), round(100 * float(np.mean(np.abs(e - mu) < marge)))])

# Événement rare : moyenne de janvier au-dessus de 700 W, avec 200 W gratuits.
p_rare = quad(lambda z: norm.pdf(z) * norm.sf((900 / (15 - 1.5 * z) - 40) / 4), -9, 9, epsabs=0, epsrel=1e-9, limit=300)[0]


cloche = lambda x, m, s: np.exp(-(((x - m) / s) ** 2) / 2) / (s * (2 * np.pi) ** 0.5)  # plus rapide que norm.pdf


def importance(centres, largeur, m, s, evenement, K, n, r):
    """K essais de n tirages, dans un mélange à parts égales de cloches ; estimations, écarts types et tailles efficaces."""
    ce = np.array(centres, float)
    k = r.integers(len(ce), size=(K, n))
    G, T = r.normal(ce[k, 0], 4 * largeur), r.normal(ce[k, 1], s * largeur)
    g = sum(cloche(G, x, 4 * largeur) * cloche(T, y, s * largeur) for x, y in ce) / len(ce)
    y = cloche(G, 40, 4) * cloche(T, m, s) / g * evenement(G * (20 - T) - 200)
    return y.mean(axis=1), y.std(axis=1, ddof=1) / n**0.5, y.sum(axis=1) ** 2 / (y**2).sum(axis=1)


largeurs = []
for largeur in (1, 0.8, 0.6, 0.4):
    e, se, ne = importance([(49, 1.6)], largeur, 5, 1.5, lambda P: P > 700, 2000, 1000, rng[6])
    largeurs.append([largeur, round(100 * float(np.mean(np.abs(e - p_rare) < 1.96 * se))), round(100 * float(np.mean(e + 1.96 * se < p_rare))), float(f"{np.median(ne):.2g}")])
e1 = importance([(49, 1.6)], 1, 5, 1.5, lambda P: P > 700, 1, 400_000, rng[6])
gain_rare = float(f"{p_rare * (1 - p_rare) / (e1[1][0] ** 2 * 400_000):.2g}")
froid = quad(lambda z: norm.pdf(z) * norm.sf((800 / (5 - 4 * z) - 40) / 4), -9, 1.2499, epsabs=0, epsrel=1e-8, limit=400)[0]
chaud = quad(lambda z: norm.pdf(z) * norm.sf((400 / (4 * z - 5) - 40) / 4), 1.2501, 9, epsabs=0, epsrel=1e-8, limit=400)[0]
oubli = []
for k, ce in enumerate(([(45, 2.2)], [(45, 2.2), (43, 29.3)])):
    e, se, ne = importance(ce, 1, 15, 4, lambda P: np.abs(P) > 600, 1, 1000, np.random.default_rng(2026 + k))
    oubli.append([round(1e4 * float(e[0]), 1), round(1.96e4 * float(se[0]), 1), round(float(ne[0]))])

# Contrôles d’une loi d’importance : écart type des y quand n grandit, puis loi élargie devant une région oubliée.
doubler = []
for largeur in (1, 0.4):
    ec = []
    for n, K in ((1000, 400), (16_000, 200)):
        ec.append(1e4 * n**0.5 * importance([(49, 1.6)], largeur, 5, 1.5, lambda P: P > 700, K, n, rng[11])[1])
    doubler.append([largeur] + [round(float(np.median(x)), 1) for x in ec])
elargir = []
for largeur in (1, 1.5, 2, 3):
    e, se, ne = importance([(45, 2.2)], largeur, 15, 4, lambda P: np.abs(P) > 600, 1000, 1000, rng[11])
    elargir.append([largeur, round(1e4 * float(np.median(e)), 1), round(100 * float(np.mean(np.abs(e - froid - chaud) < 1.96 * se)))])

# Remplir l’espace. Les séries sont calculées par lots, pour la mémoire.
moyennes = lambda nom, K, n, r, lot=250: np.concatenate([janvier(*entrees(tirer(nom, min(lot, K - k), n, r))).mean(axis=1) for k in range(0, K, lot)])
latins = {n: moyennes("latin", K, n, rng[7]) for n, K in ((10, 16_000), (25, 16_000), (64, 8000), (100, 20_000))}
remplir = [[n, len(x), float(f"{var / n / np.mean((x - mu) ** 2):.3g}")] for n, x in latins.items()]
strates = float(f"{var / 64 / np.mean((moyennes('strates', 4000, 64, rng[7]) - mu) ** 2):.2g}")
d2 = (latins[100] - mu) ** 2
bord = 1.96 * d2.std() / d2.mean() / len(d2) ** 0.5  # erreur relative de la variance, sans supposer une cloche
gain_100 = [float(f"{var / 100 / d2.mean() / (1 + e):.3g}") for e in (bord, -bord)]
quatre = latins[25].reshape(-1, 4)
quatre = [round(float(quatre.mean(axis=1).std()), 3), round(float(np.median(student.ppf(0.975, 3) * quatre.std(axis=1, ddof=1) / 2)), 2)]
v = tirer("latin", 4000, 64, rng[7], 2)
produit = round(float(1 / 144 / 64 / ((v[..., 0] - 0.5) * (v[..., 1] - 0.5)).mean(axis=1).var()), 1)
sobols = {n: moyennes("sobol", K, n, rng[8]) for n, K in ((32, 2000), (64, 4000), (100, 2000), (128, 2000))}
sobol = [[n, len(x), round(float(np.mean((x - mu) ** 2) ** 0.5), 3)] for n, x in sobols.items()]
gain_sobol = float(f"{var / 64 / np.mean((sobols[64] - mu) ** 2):.2g}")
# Intervalle de Fisher avec 400 essais : part des intervalles qui contiennent le vrai rapport, en retirant au sort dans les séries ci-dessus.
couverture = []
F = fisher.ppf(0.975, 399, 399)
for x in (latins[64], sobols[64]):
    v1 = (var / 64) * rng[9].chisquare(399, 4000) / 399
    v2 = rng[9].choice(x, (4000, 400)).var(axis=1, ddof=1)
    q = v1 / v2 / (var / 64 / x.var())
    couverture.append(round(100 * float(np.mean((q < F) & (q > 1 / F)))))
# Mi-saison, 64 calculs, 2 000 essais : hasard simple et variable de contrôle ; gain de celle-ci avec b estimée.
u_saison = {}
for n in (16, 64):
    x = entrees(rng[10].random((40_000, n, 3)), 15, 4)
    y = mi_saison(*x)
    u_saison[n] = y.mean(axis=1), controle(y, signee(*x), 0.0)[0]
saison = [round(3.92 * float(e[:2000].std()), 2) for e in u_saison[64]]
gain_b = [[n, round(float(a.var() / b.var()), 2)] for n, (a, b) in u_saison.items()]
dimension = []
for d in (2, 6, 12, 24):
    I, I2 = (np.pi**0.5 / 2 * erf(1)) ** d, ((np.pi / 8) ** 0.5 * erf(2**0.5)) ** d
    v = np.array([np.exp(-(qmc.Sobol(d, rng=rng[9]).random(4096) ** 2).sum(axis=1)).mean() for _ in range(80)]) / I - 1
    dimension.append([d, round(100 * float((I2 - I * I) ** 0.5 / 64 / I), 2), round(100 * float(np.mean(v**2) ** 0.5), 2)])
R = (2000 / (np.pi * (1 + 0.25**2 / 2 + 0.15**2 / 2))) ** 0.5
u = 100 * np.stack([qmc.Sobol(2, rng=rng[9]).random(4096) for _ in range(300)]) - 50
ang = np.arctan2(u[..., 1], u[..., 0])
dans = np.hypot(u[..., 0], u[..., 1]) < R * (1 + 0.25 * np.cos(2 * ang) + 0.15 * np.sin(3 * ang))
etang = float(f"{np.mean((1e4 * dans.mean(axis=1) - 2000) ** 2) ** 0.5:.2g}")

# La réponse : un essai de chaque sorte, graines écrites d’avance.
h = np.random.default_rng(2026)
grand = janvier(h.normal(40, 4, 10_000), h.normal(5, 1.5, 10_000), h.uniform(100, 300, 10_000))
un_latin = janvier(*entrees(qmc.LatinHypercube(3, rng=np.random.default_rng(2027)).random(100))).mean()
h = np.random.default_rng(2028)
series = np.array([janvier(*entrees(qmc.Sobol(3, rng=h).random_base2(5))).mean() for _ in range(8)])
h = np.random.default_rng(2029)
ab = [h.normal(40, 4, 100), h.normal(5, 1.5, 100), h.uniform(100, 300, 100)]
h = np.random.default_rng(2030)
ba = [h.normal(40, 4, 100), h.normal(5, 1.5, 100), h.uniform(100, 300, 100)]
ya, yb, yc = janvier(0.9 * ab[0], ab[1], ab[2]), janvier(*ab, consigne=19.0), janvier(*ba, consigne=19.0)
m95 = lambda y: round(1.96 * float(y.std(ddof=1)) / len(y) ** 0.5, 2)

# Points montrés par les images.
h = np.random.default_rng(2026)
g7 = h.normal(40, 4, 100), h.normal(5, 1.5, 100), h.uniform(100, 300, 100)
h = np.random.default_rng(2026)  # les tirages de code/13-importance.py, dans le même ordre
naif = h.normal(40, 4, 10_000), h.normal(5, 1.5, 10_000)
bon = h.normal(49, 4, 1000), h.normal(1.6, 1.5, 1000)
opposes = 80 - g7[0], 10 - g7[1], 400 - g7[2]
images = dict(
    paires=np.round(np.stack([janvier(*g7), janvier(*opposes)], axis=1), 1).tolist(),
    tranches=np.round(norm.ppf((np.arange(8) + np.random.default_rng(2026).random(8)) / 8), 2).tolist(),
    naif=np.round(np.stack(naif, axis=1)[:300], 2).tolist(),
    bon=np.round(np.stack(bon, axis=1)[:300], 2).tolist(),
    controle=np.round(np.stack([simple(*g7), janvier(*g7)], axis=1), 1).tolist(),
    latin=np.round(qmc.LatinHypercube(2, rng=np.random.default_rng(2026)).random(8), 3).tolist(),
    hasard=np.round(np.random.default_rng(2026).random((64, 2)), 3).tolist(),
    sobol=np.round(qmc.Sobol(2, rng=np.random.default_rng(2026)).random_base2(6), 3).tolist(),
    series=np.round(series, 2).tolist(),
)
print(json.dumps(dict(
    modele=modele,
    fin=round(janvier_fin(40.0, 5.0, 200.0), 2),
    simulateur=simulateur,
    cartes=dict(
        mu=round(mu, 2), s=round(s, 2), rho_paire=round(rho_paire, 4), gain_paire=round(1 / (1 + rho_paire)), gain_u=gain_u,
        rho=round(rho, 3), b=round(b_opt, 3), gain_controle=round(1 / (1 - rho**2), 1),
        communs=dict(sA=round(cov(A, A) ** 0.5, 1), sB=round(cov(B, B) ** 0.5, 1), A=round(E(A), 2), B=round(E(B), 2), ecart=round(E(A - B), 2), s=round(cov(A - B, A - B) ** 0.5, 2),
                     separes=round((cov(A, A) + cov(B, B)) ** 0.5, 1), rho=round(cov(A, B) / (cov(A, A) * cov(B, B)) ** 0.5, 4),
                     essai=[round(float((ya - yb).mean()), 2), m95(ya - yb)],
                     essai_separes=[round(float(ya.mean() - yc.mean()), 1), round(1.96 * float(np.hypot(ya.std(ddof=1), yc.std(ddof=1))) / 10, 1)]),
        biais=biais, p_rare=round(1e4 * p_rare, 2), gain_rare=gain_rare, largeurs=largeurs,
        froid=round(1e4 * froid, 2), chaud=round(1e4 * chaud, 2), oubli=oubli,
        parts=[round(100 * x) for x in parts], additif=round(100 * sum(parts), 1), remplir=remplir, strates=strates, gain_100=gain_100, quatre=quatre,
        doubler=doubler, elargir=elargir, gain_sobol=gain_sobol, couverture=couverture, saison=saison, gain_b=gain_b, produit=produit,
        sobol=sobol, dimension=dimension, etang=etang,
        grand=[round(float(grand.mean()), 2), m95(grand)], un_latin=round(float(un_latin), 2),
        series=[round(float(series.mean()), 2), round(float(student.ppf(0.975, 7) * series.std(ddof=1) / 8**0.5), 2)],
        fisher=[[k, round(float(fisher.ppf(0.975, k - 1, k - 1)), 2)] for k in (20, 100, 400)],
    ),
    images=images,
), ensure_ascii=False))
