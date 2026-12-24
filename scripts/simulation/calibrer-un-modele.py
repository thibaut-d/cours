"""Valeurs de référence de la leçon « Calibrer un modèle avec son défaut ».

Écrites dans src/lib/simulateurs/references/calibrer-un-modele.json par :
node scripts/verifier-code.mjs --ecrire calibrer-un-modele
La réalité est un programme : une partie rapide (air, meubles, surface des murs) et une partie lente (coeur des murs),
0,72 MJ/K chacune, échange H = 150 W/K, pertes G = 40 W/K. Le modèle à calibrer n'a qu'une capacité : 5 + 15 exp(-t/tau).
Tout se calcule sur des grilles ; le hasard ne sert qu'à fabriquer le bruit des relevés (écart type 0,2 °C, graines fixes).
"""
import json
import os

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")

import numpy as np

R = lambda v, n=2: round(float(v), n) + 0.0
L = lambda v, n=2: [R(a, n) for a in np.ravel(v)]
rms = lambda v, axe=None: np.sqrt(np.mean(np.square(v), axis=axe))
SIGMA, CG, PART, ECHANGE = 0.2, 10.0, 0.5, 150 / 40


def deux(t, tau=CG, a=PART, q=ECHANGE):
    """Part restante de l'écart avec le dehors, pour l'air. tau = C/G, a = part rapide de C, q = H/G."""
    A, B, D = (1 + q) / (a * tau), q / (a * tau), q / ((1 - a) * tau)
    m, d = (A + D) / 2, np.sqrt(((A - D) / 2) ** 2 + B * D)
    c = (m + d - 1 / (a * tau)) / (2 * d)
    return c * np.exp(-(m - d) * t) + (1 - c) * np.exp(-(m + d) * t)


def constantes(q=ECHANGE, a=PART, tau=CG):
    A, B, D = (1 + q) / (a * tau), q / (a * tau), q / ((1 - a) * tau)
    m, d = (A + D) / 2, np.sqrt(((A - D) / 2) ** 2 + B * D)
    return 1 / (m - d), 1 / (m + d), (m + d - 1 / (a * tau)) / (2 * d)


def matrice(M):
    """Même refroidissement par valeurs propres d'une chaîne quelconque : contrôle indépendant de la formule."""
    w, V = np.linalg.eig(M)
    c = np.linalg.solve(V, np.ones(len(M)))
    return lambda t: np.real(np.exp(np.outer(np.atleast_1d(t), w)) @ (V[0] * c))


def chaine(capas, liens, perte=40.0):
    """Capacités en MJ/K, en ligne ; seule la première perd vers le dehors. Temps en heures."""
    n = len(capas)
    M = np.zeros((n, n))
    M[0, 0] -= perte
    for i, g in enumerate(liens):
        M[i, i] -= g; M[i + 1, i + 1] -= g; M[i, i + 1] += g; M[i + 1, i] += g
    return matrice(M * 3600 / 1e6 / np.array(capas)[:, None])


t10 = np.arange(1, 21) * 0.5
verif = chaine([0.72, 0.72], [150])
assert np.allclose(verif(t10), deux(t10), atol=1e-12)
# Réalité plus riche encore : air et meubles, surface, puis dix tranches de mur
riche = chaine([0.30, 0.42] + [0.072] * 10, [400, 300] + [1500] * 9)

temp = lambda f: 5 + 15 * f
courte = lambda f, t, s=3.0: (f(t) - f(t + s)) / (1 - f(np.array(s)))  # pièce froide chauffée s heures seulement
bruit = (np.random.default_rng(2026).normal(size=80) * SIGMA).round(2)
serre = (np.random.default_rng(2027).normal(size=200) * SIGMA).round(2)
TAU = np.linspace(2, 40, 3801)
un = lambda t: 5 + 15 * np.exp(-np.asarray(t, float)[:, None] / TAU)


def quant(v, p, qs=(0.025, 0.5, 0.975)):
    """Quantiles d'une densité donnée sur une grille régulière, interpolés."""
    c = np.concatenate([[0], np.cumsum((p[1:] + p[:-1]) / 2)])
    return [float(np.interp(a * c[-1], c, v)) for a in qs]


rho = lambda d, l: np.exp(-(d**2) / 2 / l**2)
aucun = lambda a, b: 0.0 * (a - b)
libre = lambda u0=1.0, l=3.0: lambda a, b: u0**2 * rho(a - b, l)


def physique(u0=1.0, l=3.0, h=4.0):
    g = lambda t: u0 * t / h * np.exp(1 - t / h)
    return lambda a, b: g(a) * g(b) * rho(a - b, l)


class Calibre:
    """Loi de tau sur grille, bruit et écart réunis dans une covariance ; toutes les séries de relevés à la fois."""

    def __init__(s, t, noyau, ou=(1.0,), sigma=SIGMA):
        ou = np.asarray(ou, float)
        G = np.linalg.cholesky(noyau(t[:, None], t) + sigma**2 * np.eye(len(t)))
        s.inv, s.n, s.det = np.linalg.inv(G), len(t), np.log(np.diag(G)).sum()
        s.W, s.A = s.inv @ un(t), noyau(ou[:, None], t) @ s.inv.T
        s.kk = np.maximum(np.array([float(noyau(a, a)) for a in ou]) - np.sum(s.A**2, 1), 0)
        s.modele = un(ou)
        s.B = s.modele - s.A @ s.W

    def __call__(s, Y):
        Y = np.atleast_2d(Y)
        w = s.inv @ Y.T
        s.ln = -0.5 * (np.sum(w**2, 0)[:, None] - 2 * w.T @ s.W + np.sum(s.W**2, 0))
        haut = s.ln.max(1, keepdims=True)
        p = np.exp(s.ln - haut)
        s.evidence = haut[:, 0] + np.log(p.mean(1)) - s.det - s.n / 2 * np.log(2 * np.pi)
        p /= p.sum(1, keepdims=True)
        m0 = p @ s.B.T
        s.m = m0 + (s.A @ w).T
        s.u = np.sqrt(s.kk + np.maximum(p @ (s.B**2).T - m0**2, 0))
        mm = p @ s.modele.T
        s.um = np.sqrt(np.maximum(p @ (s.modele**2).T - mm**2, 0))  # doute sur la part du modèle seul
        s.p, s.mm = p, mm
        return s

    def q(s):
        return np.array([quant(TAU, p) for p in s.p])


def meilleur(t, y):
    S = np.sum((y[:, None] - un(t)) ** 2, 0)
    k = int(S.argmin())
    return TAU[k], S[k]


def creux(t, y):
    """Le même minimum, affiné par une parabole : il ne tombe pas sur un pas de la grille, donc pas au bord d'un arrondi."""
    S = np.sum((y[:, None] - un(t)) ** 2, 0)
    k = int(S.argmin())
    a, b, c = S[k - 1 : k + 2]
    return TAU[k] + (TAU[1] - TAU[0]) * (a - c) / (2 * (a - 2 * b + c))


heures = lambda D, pas=0.5: np.arange(1, round(D / pas) + 1) * pas
y80 = (temp(deux(heures(40))) + bruit).round(2)
y20 = y80[:20]
t200 = heures(10, 0.05)
y200 = temp(deux(t200)) + serre

# --- Chapitre 1
tau1, S1 = meilleur(t10, y20)
r = y20 - 5 - 15 * np.exp(-t10 / tau1)
lent, rapide, c = constantes()
long = np.linspace(0, 400, 400001)
f = deux(long)
chap1 = dict(
    releves=L(y20), tau=R(tau1), S=R(S1), rms=R(rms(r)), residus=L(r, 2), signes=int(np.sum(r[1:] * r[:-1] < 0)), petit_S=R(0.04 * 19, 2),
    moyennes=[R(r[:4].mean(), 1), R(r[5:14].mean(), 1), R(r[15:].mean(), 1)],
    durees={str(D): R(creux(heures(D), y80[: 2 * D]), 1) for D in (5, 10, 20, 40)},
    ideal={str(D): R(creux(heures(D), temp(deux(heures(D)))), 2) for D in (5, 10, 20, 40)},
    lent=R(lent), rapide=R(rapide), part_lente=R(c, 3), aire=R(np.sum((f[1:] + f[:-1]) / 2) * 0.001, 3),
    ecart10={str(h): R(15 * (deux(np.array(float(h))) - np.exp(-h / 10)), 2) for h in (0.5, 1, 1.5, 2, 3, 5, 10, 15, 20, 40)})

# --- Chapitres 2 à 4 : la loi de tau, selon l'écart permis
A_PRIORI = dict(aucun=aucun, libre=libre(), physique=physique())
N = 300
Z = np.random.default_rng(1).normal(size=(N, 80)) * SIGMA
Zs = np.random.default_rng(2).normal(size=(N, 200)) * SIGMA
contient = lambda q, v: R(np.mean((q[:, 0] <= v) & (q[:, 2] >= v)), 2)


def bilan(t, y, bruits, noyau, sigma=SIGMA):
    m = Calibre(t, noyau, sigma=sigma)
    q = m(temp(deux(t)) + bruits).q()
    return dict(q=L(m(y).q(), 2), largeur=R(np.mean(q[:, 2] - q[:, 0]), 2), cg=contient(q, CG), lent=contient(q, lent))


lois = {n: dict(nuit=bilan(t10, y20, Z[:, :20], k), serre=bilan(t200, y200, Zs, k), jour=bilan(heures(20), y80[:40], Z[:, :40], k), long=bilan(heures(40), y80, Z, k))
        for n, k in A_PRIORI.items()}
# Sans défaut, l'a priori physique contient-il 10 h ? Et la vitesse d'extinction change-t-elle le résultat à 40 h ?
sans_defaut = {str(D): contient(Calibre(heures(D), physique())(5 + 15 * np.exp(-heures(D) / CG) + Z[:, : 2 * D]).q(), CG) for D in (26, 28, 30)}
long_bosse = {str(h): bilan(heures(40), y80, Z, physique(h=h)) for h in (2, 6)}
long_taille = {str(u): bilan(heures(40), y80, Z, physique(u))["cg"] for u in (0.5, 2)}


def alertes(f, graine, n=2000):
    """Nuits de 10 h : changements de signe des résidus, et intervalles à 5 h et à 10 h disjoints."""
    Y = temp(f(t10)) + np.random.default_rng(graine).normal(size=(n, 20)) * SIGMA
    tau = np.linspace(7, 14, 351)
    M = 5 + 15 * np.exp(-t10[:, None] / tau)
    r = Y - M[:, (np.sum(M**2, 0) - 2 * Y @ M).argmin(1)].T
    c = np.sum(r[:, 1:] * r[:, :-1] < 0, 1)
    a, b = (Calibre(t10[:k], aucun)(Y[:1000, :k]).q() for k in (10, 20))
    return dict(moyenne=R(c.mean(), 1), un=R(np.mean(c <= 1), 4), cinq=R(np.mean(c <= 5), 4), disjoints=R(np.mean((a[:, 2] < b[:, 0]) | (b[:, 2] < a[:, 0])), 3))


signes = dict(juste=alertes(lambda t: np.exp(-t / CG), 4), defaut=alertes(deux, 5))
gonfle = bilan(t10, y20, Z[:, :20], aucun, sigma=float(np.sqrt(S1 / 19)))
m = Calibre(t10, libre(), [5.0])(y20)
partage = dict(somme=[R(m.m[0, 0], 1), R(m.u[0, 0], 2)], modele=[R(m.mm[0, 0], 1), R(m.um[0, 0], 1)])
taille = {str(u): R(Calibre(t10, libre(u) if u else aucun)(y20).evidence[0], 1) for u in (0, 0.1, 0.2, 0.3, 0.5, 1, 2, 3)}
taille_physique = {str(u): R(Calibre(t10, physique(u))(y20).evidence[0], 1) for u in (0.1, 0.2, 0.3, 0.5, 1, 2, 3)}
reglages = {f"{n} {u:g} {l:g} {h:g}": L(Calibre(t10, physique(u, l, h) if n == "physique" else libre(u, l))(y20).q(), 1)
            for n, u, l, h in (("libre", 1, 3, 0), ("libre", 1, 2, 0), ("libre", 1, 5, 0), ("libre", 0.5, 3, 0), ("libre", 2, 3, 0), ("physique", 0.5, 3, 4), ("physique", 2, 3, 4), ("physique", 1, 5, 4), ("physique", 1, 3, 2), ("physique", 1, 3, 6))}

# --- Chapitre 5 : prédire
OU = np.array([1.0, 3, 6, 9, 12, 16, 20, 24, 30])
V5 = dict(A_PRIORI, petit=physique(0.3))
prevoir = {}
for n, k in V5.items():
    m = Calibre(t10, k, OU)
    s = m(temp(deux(t10)) + Z[:, :20])
    prevoir[n] = dict(couverture=L(np.mean(abs(s.m - temp(deux(OU))) <= 1.96 * s.u, 0)), fort=None)
    s = m(temp(deux(t10, q=ECHANGE / 2)) + Z[:, :20])
    prevoir[n]["fort"] = L(np.mean(abs(s.m - temp(deux(OU, q=ECHANGE / 2))) <= 1.96 * s.u, 0))
    s = m(y20)
    prevoir[n].update(m=L(s.m, 2), marge=L(1.96 * s.u, 2))
prevoir["vrai"] = L(temp(deux(OU)))

# Le modèle à deux capacités, sur une grille de trois paramètres
gT, gA, gQ = np.linspace(8, 13, 41), np.linspace(0.005, 0.95, 43), np.geomspace(0.5, 50, 25)
P = [v.ravel() for v in np.meshgrid(gT, gA, gQ, indexing="ij")]
sur = lambda t, g=deux: np.array([5 + 15 * g(x, *P) for x in t])
t20 = 10 + t10
M2, M2tard = sur(t10), sur(t20)
M2neuf = np.array([5 + 15 * courte(lambda u: deux(u, *P), x) for x in t10])


def mur(t, tau, a, q):
    """Part restante pour la partie lente, tirée du bilan de l'air."""
    A, B, D = (1 + q) / (a * tau), q / (a * tau), q / ((1 - a) * tau)
    m, d = (A + D) / 2, np.sqrt(((A - D) / 2) ** 2 + B * D)
    c = (m + d - 1 / (a * tau)) / (2 * d)
    return ((1 + q - a * tau * (m - d)) * c * np.exp(-(m - d) * t) + (1 + q - a * tau * (m + d)) * (1 - c) * np.exp(-(m + d) * t)) / q


def loi(Y, M):
    Y = np.atleast_2d(Y)
    S = (np.sum(Y**2, 1)[:, None] - 2 * Y @ M + np.sum(M**2, 0)) / SIGMA**2
    p = np.exp(-(S - S.min(1, keepdims=True)) / 2)
    return p / p.sum(1, keepdims=True), S.min(1), p.mean(1)


def marges(p):
    c = p.reshape(len(gT), len(gA), len(gQ))
    return [L(quant(g, c.sum(tuple(j for j in range(3) if j != i))), 2) for i, g in enumerate((gT, gA, np.log(gQ)))]


def predire(p, M):
    m = p @ M.T
    return m, np.sqrt(np.maximum(p @ (M**2).T - m**2, 0))


p2, S2, moyenne2 = loi(y20, M2)
m2 = marges(p2[0])
m2[2] = L(40 * np.exp(m2[2]), -1)  # H en W/K
ymur = temp(mur(t10, CG, PART, ECHANGE)) + bruit[40:60]
p3, _, _ = loi(np.r_[y20, ymur], np.r_[M2, sur(t10, mur)])
m3 = marges(p3[0])
m3[2] = L(40 * np.exp(m3[2]), -1)



def largeur(tair, tmur, graine, n=60):
    """Largeur moyenne des intervalles à 95 % de la part rapide et de H (W/K), selon les relevés pris dans la nuit."""
    M = np.r_[sur(tair), sur(tmur, mur)] if len(tmur) else sur(tair)
    vrai = np.r_[temp(deux(tair)), temp(mur(tmur, CG, PART, ECHANGE))]
    p = loi(vrai + np.random.default_rng(graine).normal(size=(n, len(vrai))) * SIGMA, M)[0]
    q = [marges(v) for v in p]
    return dict(part=R(np.mean([v[1][2] - v[1][0] for v in q])), H=R(np.mean([40 * (np.exp(v[2][2]) - np.exp(v[2][0])) for v in q]), -1))


rien = np.array([])
nombre = dict(air20=largeur(t10, rien, 6), air40=largeur(heures(10, 0.25), rien, 7), mixte40=largeur(t10, t10, 8),
              air200=largeur(t200, rien, 9), mixte200=largeur(heures(10, 0.1), heures(10, 0.1), 10))
coeur = 5 + 15 * (1 - mur(3.0, CG, PART, ECHANGE)) / (1 - deux(3.0))  # partie lente à la coupure, après 3 h à puissance constante
assert abs(coeur - 15) < 0.1
rng = np.random.default_rng(3)
K = 200
cote = [np.sort(rng.permutation(20)[:5]) for _ in range(K)]  # cinq relevés mis de côté au hasard
neufs = rng.normal(size=(K, 40)) * SIGMA


def epreuves(f):
    """Erreur typique et part des relevés dans la bande, sur K séries : au hasard, plus tard, essai neuf."""
    Y, tard, neuf = temp(f(t10)) + Z[:K, :20], temp(f(t20)) + neufs[:, :20], temp(courte(f, t10)) + neufs[:, 20:]
    note = lambda y, m, u: [R(rms(y - m, 1).mean()), R(np.mean(abs(y - m) <= 1.96 * np.hypot(u, SIGMA)), 5)]
    sortie = {}
    for n in ("aucun", "libre", "physique", "deux"):
        h = []
        for i, j in enumerate(cote):
            g = np.setdiff1d(np.arange(20), j)
            if n == "deux":
                m, u = predire(loi(Y[i, g], M2[g])[0], M2[j])
            else:
                s = Calibre(t10[g], V5[n], t10[j])(Y[i, g])
                m, u = s.m, s.u
            h.append((Y[i, j], m[0], u[0]))
        if n == "deux":
            p = loi(Y, M2)[0]
            (m, u), (mn, un_) = predire(p, M2tard), predire(p, M2neuf)
        else:
            s = Calibre(t10, V5[n], np.r_[t10, t20])(Y)
            m, u, mn, un_ = s.m[:, 20:], s.u[:, 20:], s.m[:, :20], s.u[:, :20]
        sortie[n] = dict(hasard=note(*map(np.array, zip(*h))), tard=note(tard, m, u), neuf=note(neuf, mn, un_))
    return sortie


plat = -20 / 2 * np.log(2 * np.pi) - 20 * np.log(SIGMA)
chap5 = dict(
    prevoir=prevoir, epreuves=epreuves(deux), riche=epreuves(riche), riche_ecart=R(abs(15 * (riche(t10) - deux(t10))).max(), 1),
    deux=dict(tau=m2[0], part=m2[1], H=m2[2], S=R(S2[0], 1), meilleur=L([v[p2[0].argmax()] for v in P], 4)), avec_mur=dict(tau=m3[0], part=m3[1], H=m3[2]),
    evidence=dict({n: R(Calibre(t10, k)(y20).evidence[0], 1) for n, k in A_PRIORI.items()}, deux=R(-S2[0] / 2 + np.log(moyenne2[0]) + plat, 1)),
    aic=dict(un=R(S1 / SIGMA**2 + 2, 0), deux=R(S2[0] + 6, 0)),
    neuf=dict(vrai=L(temp(courte(deux, OU[:4])), 1), un=L(5 + 15 * np.exp(-OU[:4] / tau1), 1), coeur=R(coeur, 1)), nombre=nombre)

# --- Simulateur
sim = []
for q in (0, ECHANGE, ECHANGE / 2):
    y = (temp(deux(heures(40), q=q) if q else np.exp(-heures(40) / CG)) + bruit).round(2)
    for n, k in A_PRIORI.items():
        sim.append(dict(H=R(40 * q, 0), a_priori=n, q={str(D): L(Calibre(heures(D), k)(y[: 2 * D]).q(), 2) for D in (5, 10, 20, 30, 40)}))
print(json.dumps(dict(bruit=L(bruit), chap1=chap1, lois=lois, gonfle=gonfle, sans_defaut=sans_defaut, long_bosse=long_bosse, long_taille=long_taille, signes=signes, partage=partage, taille=taille, taille_physique=taille_physique, reglages=reglages, chap5=chap5,
                      constantes={str(R(40 * q, 0)): L(constantes(q)[:2]) for q in (ECHANGE, ECHANGE / 2)}, simulateur=sim), ensure_ascii=False, indent=1))
