"""Valeurs de référence de la leçon « Assimilation de données ».

Écrites dans src/lib/simulateurs/references/assimilation-de-donnees.json par :
node scripts/verifier-code.mjs --ecrire assimilation-de-donnees
Modèle de Lorenz (10, 28, 8/3), RK4, h = 0,01, sans unité. On mesure x seul, écart type 1, tous les 0,1.
Le modèle est chaotique : aucun essai ne dure plus de 25 unités de temps, mise en route comprise, et seuls sont écrits
des médianes, des moyennes et des comptes sur beaucoup d’essais, très arrondis.
Ligne de 60 stations (chapitre 3) : erreurs d’écart type 1, corrélation e^(−d/8), une station sur six mesure à 0,5 près.
"""
import json
import sys
from math import cos, log, pi

import numpy as np

plus, moins, fois = np.add, np.subtract, np.multiply
CLIMAT, ECART = np.array([0, 0, 23.5]), np.array([8, 9, 8.6])
sortie = {}


def lorenz(rho=28.0, sigma=10):
    def f(u, s, t):  # pente écrite dans s ; t : brouillon. Rien n’est alloué : le calcul est deux à trois fois plus rapide.
        (x, y, z), (sx, sy, sz) = u, s
        moins(y, x, sx)
        fois(sx, sigma, sx)
        moins(rho, z, t)
        fois(t, x, t)
        moins(t, y, sy)
        fois(z, 8 / 3, t)
        fois(x, y, sz)
        moins(sz, t, sz)

    return f


juste, faux = lorenz(28.0), lorenz(26.0)


def avance(u, n, f=juste, h=0.01):  # n pas de RK4
    u, k, w, somme, t = u.copy(), *(np.empty_like(u) for _ in range(3)), np.empty_like(u[0])
    U, K, W = tuple(u), tuple(k), tuple(w)  # les mêmes tableaux, vus ligne par ligne
    for _ in range(n):
        f(U, K, t)
        np.copyto(somme, k)
        for avancee, poids in ((h / 2, 2), (h / 2, 2), (h, 1)):
            fois(k, avancee, w)
            plus(w, u, w)
            f(W, K, t)
            plus(somme, k, somme)
            if poids == 2:
                plus(somme, k, somme)
        fois(somme, h / 6, somme)
        plus(u, somme, u)
    return u


def lancer(u, mesures, pas=10, f=juste):  # états aux mesures suivantes
    l = []
    for _ in range(mesures):
        u = avance(u, pas, f)
        l.append(u)
    return np.array(l)


def essais(R, graine, K=100, pas=10):  # vérités (K + 1, 3, R), mesures de x (K + 1, R)
    g = np.random.default_rng(graine)
    u = avance(g.normal([[0], [0], [25]], 5, (3, R)), 500)
    v = np.concatenate([u[None], lancer(u, K, pas)])
    return v, v[:, 0] + g.normal(0, 1, (K + 1, R))


def ensemble(m, N, gamma, pas=10, f=juste, perturbe=1):
    """Filtre d’ensemble. gamma : un nombre, ou un par essai (R, 1). perturbe : 1, mesures perturbées ; 0, la même mesure
    pour tous ; 2, racine carrée (déterministe) : la moyenne est corrigée avec K, les écarts avec une partie de K."""
    g = np.random.default_rng(7)
    X = CLIMAT[:, None, None] + ECART[:, None, None] * g.normal(size=(3, m.shape[1], N))
    A, V = [], []
    for k in range(len(m)):
        X = avance(X, pas, f) if k else X
        moy = X.mean(2, keepdims=True)
        D = gamma * (X - moy)
        P = (D * D[0]).sum(2) / (N - 1)
        G = P / (P[0] + 1)
        if perturbe == 2:
            X = moy + G[:, :, None] * (m[k][:, None] - moy[0]) + D - (G / (1 + 1 / np.sqrt(P[0] + 1)))[:, :, None] * D[0]
        else:
            X = moy + D
            X = X + G[:, :, None] * (m[k][:, None] + perturbe * g.normal(size=X[0].shape) - X[0])
        A.append(X.mean(2))
        V.append(X.var(2, ddof=1).sum(0))
    return np.array(A), np.array(V)


depart = lambda m: CLIMAT[:, None] + np.array([[64], [63], [0]]) / 65 * m[0]  # climat corrigé par la première mesure


def var3(m, B, f=juste, b=1):  # B fixe : analyses et ébauches ; b : multiplicateur de B, un nombre ou un par essai
    G, A = B[:, :1] * b / (B[0, 0] * b + 1), [depart(m)]
    E = [A[0]]
    for k in range(1, len(m)):
        E.append(avance(A[-1], 10, f))
        A.append(E[-1] + G * (m[k] - E[-1][0]))
    return np.array(A), np.array(E)


def ajuster(xb, m, Bi, tours, f=juste, depuis=None, eps=1e-5):
    """4D-Var : Levenberg-Marquardt, `tours` évaluations de 4 lancers (l’état et trois départs décalés).
    Bi, inverse de B : une matrice (3, 3), ou une par essai (3, 3, R)."""
    Bi = np.broadcast_to(Bi if Bi.ndim == 3 else Bi[:, :, None], (3, 3, xb.shape[1]))
    L, u, mu = len(m), (xb if depuis is None else depuis).copy(), np.full(xb.shape[1], 1e-3)
    decale = np.concatenate([np.zeros((3, 1)), eps * np.eye(3)], 1)

    def tout(u, xb, Bi, m):
        T = lancer(u[:, :, None] + decale[:, None], L, f=f)
        G = (T[:, 0, :, 1:] - T[:, 0, :, :1]) / eps
        J = ((u - xb) * np.einsum("ijr,jr->ir", Bi, u - xb)).sum(0) / 2 + ((T[:, 0, :, 0] - m) ** 2).sum(0) / 2
        return J, G, T[..., 0]

    J, G, T = tout(u, xb, Bi, m)
    a = np.arange(u.shape[1])  # essais encore en mouvement
    for _ in range(tours - 1):
        b = Bi[:, :, a]
        H = b.transpose(2, 0, 1) + np.einsum("lri,lrj->rij", G, G)
        g = np.einsum("ijr,jr->ir", b, u[:, a] - xb[:, a]) + np.einsum("lri,lr->ir", G, T[:, 0, a] - m[:, a])
        w = u[:, a] - np.linalg.solve(H * (1 + mu[:, None, None] * np.eye(3)), g.T[:, :, None])[:, :, 0].T
        reste = np.abs(w - u[:, a]).max(0) > 1e-6  # correction devenue minuscule : cet essai est fini
        if not reste.any():
            break
        a, w, G, mu = a[reste], w[:, reste], G[:, reste], mu[reste]
        Jn, Gn, Tn = tout(w, xb[:, a], Bi[:, :, a], m[:, a])
        ok = Jn < J[a] - 1e-6  # un gain trop petit ne dépend que des arrondis
        c = a[ok]
        u[:, c], J[c], T[:, :, c] = w[:, ok], Jn[ok], Tn[..., ok]
        G, mu = np.where(ok[None, :, None], Gn, G), np.where(ok, mu / 5, mu * 4)
    return u, J, T


def var4(m, L, B, f=juste, tours=5):  # fenêtres de L mesures, à la suite ; B : (3, 3), ou déjà inversée (3, 3, R)
    A, Bi = np.full((len(m), 3, m.shape[1]), np.nan), np.linalg.inv(B) if B.ndim == 2 else B
    A[0] = depart(m)
    for k in range(0, len(m) - L, L):
        A[k + 1 : k + 1 + L] = ajuster(A[k], m[k + 1 : k + 1 + L], Bi, tours, f)[2]
    return A


def etendu(m, q, f=juste, eps=1e-5):
    """Filtre de Kalman étendu, 4 lancers : l’état et trois départs décalés, qui donnent la jacobienne F.
    q : variance ajoutée à chaque nombre avant la correction, un nombre ou un par essai."""
    R, decale = m.shape[1], np.concatenate([np.zeros((3, 1)), eps * np.eye(3)], 1)
    x, P = np.broadcast_to(CLIMAT[:, None], (3, R)), np.broadcast_to(np.diag(ECART**2.0)[:, :, None], (3, 3, R))
    A = []
    for k in range(len(m)):
        if k:
            T = avance(x[:, :, None] + decale[:, None], 10, f)
            x, F = T[..., 0], (T[..., 1:] - T[..., :1]) / eps  # F[i, essai, j]
            P = np.einsum("irj,jkr,lrk->ilr", F, P, F) + q * np.eye(3)[:, :, None]
        G = P[:, 0] / (P[0, 0] + 1)
        x, P = x + G * (m[k] - x[0]), P - G[:, None] * P[None, 0]
        A.append(x)
    return np.array(A)


def par_essai(A, v, tous=3, debut=30):  # erreur typique de chaque essai, après la mise en route
    i = [k for k in range(debut, len(A)) if k % tous == 0]
    return np.sqrt(((A - v[: len(A)])[i] ** 2).sum(1).mean(0))


globale = lambda s: float(np.sqrt((s**2).mean()))
cov = lambda E: np.einsum("kir,kjr->ij", E, E) / (E.shape[0] * E.shape[2])


def decrochage(u, v, f=juste, duree=400):  # premier temps où la prévision est à 5 ou plus de la vérité
    # u peut contenir plusieurs jeux de prévisions à la suite, pour les mêmes vérités v
    t, n, w = np.full(u.shape[1], duree / 100), u.shape[1], np.concatenate([u, v], 1)
    for i in range(duree):
        loin = ((w[:, :n].reshape(3, -1, v.shape[1]) - w[:, None, n:]) ** 2).sum(0).ravel() >= 25
        t = np.where(loin & (t == duree / 100), i / 100, t)
        w = avance(w, 1, f)
    return t


mediane = lambda t, c=1: round(float(np.median(t)), c)

# --- 1. Un modèle sans mesures ------------------------------------------------------------------------------------
v, m = essais(400, 2026)
u = v[0] + np.random.default_rng(1).normal(size=v[0].shape)
derive = [np.sqrt(((w - v[10 * i]) ** 2).sum(0)) for i, w in enumerate([u, *lancer(u, 5, 100)])]
sortie["seul"] = [mediane(e, 1) for e in derive]
sortie["climat"] = [round(float(np.sqrt(((v - CLIMAT[:, None]) ** 2).sum(1).mean())), 0), round(float(v[:, 0].std()), 0)]

# --- 2 et 3. Filtre d’ensemble ------------------------------------------------------------------------------------
def resume(A, V, v):
    s = par_essai(A, v, 1)
    return [mediane(s), perdus(s), round(globale(s), 1), round(float(np.sqrt(V[30:].mean())), 1)]


perdus = lambda s, seuil=3: round(100 * float((s > seuil).mean()), 2)  # un compte sur 400 : multiple de 0,25
par_taille = {N: ensemble(m, N, 1) for N in (3, 5, 10, 20, 50)}
sortie["membres"] = [[N, *resume(*r, v)] for N, r in par_taille.items()]
gammas = (1.02, 1.05, 1.1, 1.2, 1.4)
A, V = ensemble(np.tile(m, 5), 10, np.repeat(gammas, 400)[:, None])
sortie["inflation"] = [[g, *resume(A[..., 400 * i : 400 * i + 400], V[:, 400 * i : 400 * i + 400], v)] for i, g in enumerate(gammas)]
sans = ensemble(m, 20, 1, perturbe=0)
sortie["sansPerturber"] = resume(*sans, v)
sortie["sansPerturberGonfle"] = resume(*ensemble(m, 20, 1.1, perturbe=0), v)
sortie["racineCarree"] = [[N, *resume(*ensemble(m, N, 1, perturbe=2), v)] for N in (10, 20)]
seuils = lambda A: [perdus(par_essai(A, v, 1), s) for s in (2, 3, 5, 8)]  # le classement dépend-il du seuil 3 ?
sortie["seuils"] = {**{f"{N} membres": seuils(par_taille[N][0]) for N in (3, 10, 20)}, "20 sans perturber": seuils(sans[0])}
# table du simulateur : temps médian avant décrochage, inflation 1,05
table = [(pas, N) for pas in (10, 20, 40) for N in (3, 5, 10, 50)]
fins = [ensemble(m[: 61 : pas // 10], N, 1.05, pas)[0][-1] for pas, N in table]
t = decrochage(np.concatenate(fins, 1), v[60]).reshape(12, 400)
sortie["decrochage"] = [[*c, *(round(float(q), 1) for q in np.quantile(l, (0.1, 0.5, 0.9)))] for c, l in zip(table, t)]


# les essais que dessine le simulateur : mêmes tirages (mulberry32, puis Box et Muller), autre programme
def normales(graine):
    etat = [graine]

    def uniforme():
        etat[0] = (etat[0] + 0x6D2B79F5) & 0xFFFFFFFF
        t = etat[0]
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return lambda: (-2 * log(1 - uniforme())) ** 0.5 * cos(2 * pi * uniforme())


vs, ms = np.empty((61, 3, 3)), np.empty((61, 3))
for t in range(3):
    g = normales(101 + t)
    vs[0, :, t] = avance(np.array([5 * g(), 5 * g(), 25 + 5 * g()])[:, None], 500)[:, 0]
    vs[1:, :, t] = lancer(vs[0, :, t : t + 1], 60)[:, :, 0]
    ms[:, t] = [vs[k, 0, t] + g() for k in range(61)]
fins, cas = [], [(3, 1), (5, 1), (10, 1), (50, 1), (10, 2), (10, 4)]
for N, tous in cas:
    gs = [normales(1001 + t) for t in range(3)]
    X = np.array([[[8 * g(), 9 * g(), 23.5 + 8.6 * g()] for _ in range(N)] for g in gs]).transpose(2, 0, 1)
    for k in range(0, 61, tous):
        X = avance(X, 10 * tous) if k else X
        D = 1.05 * (X - X.mean(2, keepdims=True))
        P = (D * D[0]).sum(2) / (N - 1)
        X = X.mean(2, keepdims=True) + D
        X = X + (P / (P[0] + 1))[:, :, None] * (ms[k][:, None] + np.array([[g() for _ in range(N)] for g in gs]) - X[0])
    fins.append(X.mean(2))
t = decrochage(np.concatenate(fins, 1), np.tile(vs[-1], 6)).reshape(6, 3)
sortie["simulateur"] = [[N, tous / 10, [round(float(q), 2) for q in l]] for (N, tous), l in zip(cas, t)]

# --- 3. Localisation : une ligne de 60 stations -------------------------------------------------------------------
n, a = 60, float(np.exp(-1 / 8))
d = abs(np.arange(n)[:, None] - np.arange(n))
lues = np.arange(3, n, 6)


def cartes(g, *forme):
    x = g.normal(size=(*forme, n))
    for i in range(1, n):
        x[..., i] = a * x[..., i - 1] + np.sqrt(1 - a * a) * x[..., i]
    return x


g = np.random.default_rng(11)
vrai = cartes(g, 1000)
lu = vrai[:, lues] + 0.5 * g.normal(size=(1000, 10))


def erreur(P):  # P : seulement les colonnes des stations lues
    x = P @ np.linalg.solve(P[..., lues, :] + 0.25 * np.eye(10), lu[:, :, None])
    return float(np.sqrt(((x[:, :, 0] - vrai) ** 2).mean()))


portees = (3, 6, 10, 15, 20, 30, 45, 60)
sortie["stations"] = {"exacte": round(erreur((a**d)[:, lues]), 2), "portees": portees, "ensembles": []}
for N in (10, 20, 50):
    X = cartes(g, 1000, N)
    X -= X.mean(1, keepdims=True)
    P = X.transpose(0, 2, 1) @ X / (N - 1)
    e = np.sqrt(np.einsum("rii->ri", P))
    loin = (P / e[:, :, None] / e[:, None, :])[:, d >= 40]
    sortie["stations"]["ensembles"].append(
        [N, round(erreur(P[..., lues]), 2), round(float(loin.std()), 2), [round(erreur(P[..., lues] * np.maximum(0, 1 - d / D)[:, lues]), 2) for D in portees]]
    )

# image : le premier ensemble de 20 cartes du programme localiser.py, corrélations avec la station 11 (rang 10)
g = np.random.default_rng(2026)
cartes(g, 1000, 1), g.normal(0, 0.5, (1000, 10)), cartes(g, 1000, 10)
sortie["imageCorrelations"] = [round(float(c), 2) for c in np.corrcoef(cartes(g, 1000, 20)[0].T)[10]]

# --- 4. Fenêtre qui s’allonge, équivalences -----------------------------------------------------------------------
vf, mf = v[:, :, :200], m[:, :200]
xb = vf[0] + np.random.default_rng(5).normal(size=(3, 200))
sortie["fenetre"], lent, fait = [], xb, 0
for L in (10, 20, 30):
    u, J, T = ajuster(xb, mf[1 : L + 1], np.eye(3), 30)
    for l in range(fait + 5, L + 1, 5):  # fenêtre allongée par pas de 0,5, en repartant du dernier résultat
        lent, Jl, Tl = ajuster(xb, mf[1 : l + 1], np.eye(3), 5, depuis=lent)
    fait = L
    Jv = ((vf[0] - xb) ** 2).sum(0) / 2 + ((vf[1 : L + 1, 0] - mf[1 : L + 1]) ** 2).sum(0) / 2
    fin = lambda T: mediane(np.sqrt(((T[-1] - vf[L]) ** 2).sum(0)))
    sortie["fenetre"].append([L / 10, round(100 * float((J > Jv + 10).mean()), 1), fin(T), round(100 * float((Jl > Jv + 10).mean()), 1), fin(Tl)])
# équivalence : même modèle linéaire (une rotation amortie), mêmes B et R ; état final du 4D-Var et du filtre de Kalman
F, x, P = np.array([[0.9, -0.3], [0.3, 0.9]]), np.array([1.0, 0.0]), np.diag([2.0, 3.0])
relu = np.random.default_rng(3).normal(0, 2, 12)
u, B = x, P
G = np.array([np.linalg.matrix_power(F, k + 1)[0] for k in range(12)])
depart4 = u + np.linalg.solve(np.linalg.inv(B) + G.T @ G, G.T @ (relu - G @ u))
for r in relu:
    x, P = F @ x, F @ P @ F.T
    K = P[:, 0] / (P[0, 0] + 1)
    x, P = x + K * (r - x[0]), P - np.outer(K, P[0])
sortie["equivalence"] = bool(np.abs(np.linalg.matrix_power(F, 12) @ depart4 - x).max() < 1e-10)
# B du jour : dispersion de l’ébauche selon les moments (20 membres, inflation 1,05)
_, V = ensemble(m, 20, 1.05)
sortie["dispersionDuJour"] = [round(float(q), 1) for q in np.sqrt(np.quantile(V[30:], (0.1, 0.5, 0.9)))]


# --- 5. Duel : 20 lancers du modèle au plus par unité de temps simulée --------------------------------------------
def signes(m, n=12):  # les 12 dernières mesures, leurs carrés et leurs produits
    Z = [m[n - 1 - i : len(m) - i] for i in range(n)]
    return np.stack([np.ones_like(Z[0]), *Z, *(Z[i] * Z[j] for i in range(n) for j in range(i, n))])


def insertion(m, f=juste):  # remplacer x par la mesure, garder y et z du modèle
    A = [depart(m)]
    for k in range(1, len(m)):
        w = avance(A[-1], 10, f)
        A.append(np.stack([m[k], w[1], w[2]]))
    return np.array(A)


vr, mr = essais(160, 2025, 60)
vt, mt = essais(300, 2027)


def regler(f, gammas, fenetres, tailles, bruits):  # même règle pour tous : plus petite erreur sur 160 essais dont on connaît la vérité
    paquets = lambda A, n, L=3: [globale(e) for e in par_essai(A[: 61 - 60 % L], np.tile(vr[:61], n), L).reshape(n, 160)]
    B3, n = np.diag([1.0, 2, 2]), len(tailles)
    for _ in range(3):
        B3 = cov((var3(mr, B3, f)[1] - vr[:61])[30:])
    t3 = [*zip(paquets(var3(np.tile(mr, n), B3, f, np.repeat(tailles, 160))[0], n), tailles)]
    A = ensemble(np.tile(mr, len(gammas)), 20, np.repeat(gammas, 160)[:, None], f=f)[0]
    te = [*zip(paquets(A, len(gammas)), gammas)]
    C = cov((var4(mr, 3, np.diag([0.5, 1, 1]), f) - vr[:61])[30:58:3])
    inverses = np.repeat(np.stack([np.linalg.inv(b * C) for b in tailles], 2), 160, 2)
    t4 = [(e, L, b) for L in fenetres for e, b in zip(paquets(var4(np.tile(mr, n), L, inverses, f), n, L), tailles)]
    tk = [*zip(paquets(etendu(np.tile(mr, len(bruits)), np.repeat(bruits, 160), f), len(bruits)), bruits)]
    b3, ge, (_, L, b4) = min(t3)[1], min(te)[1], min(t4)
    return {"B": b3 * B3, "gamma": ge, "L": L, "C": b4 * C, "q": min(tk)[1], "choix": [b3, ge, L, b4, min(tk)[1]], "fenetres": {L: min(t[0] for t in t4 if t[1] == L) for L in fenetres}}


def comparer(r, f=juste, simples=True):
    L = r["L"]
    A = {"var3": var3(mt, r["B"], f)[0], "var4": var4(mt, L, r["C"], f), "etendu": etendu(mt, r["q"], f)}
    A["ensemble"], V = ensemble(mt, 20, r["gamma"], f=f)
    res = {}
    if simples:
        S = signes(mr)
        Q, Y = S[:, 19:].reshape(len(S), -1), vr[30:61].transpose(1, 0, 2).reshape(3, -1)
        W = np.linalg.solve(Q @ Q.T + 1e-3 * Q.shape[1] * np.eye(len(S)), Q @ Y.T)
        A["regression"] = np.concatenate([np.zeros((11, 3, 300)), np.einsum("fi,fkr->kir", W, signes(mt))])
        A["climat"], A["insertion"] = np.broadcast_to(CLIMAT[:, None], (101, 3, 300)), insertion(mt, f)
    fin = 100 - 100 % L  # dernière fin de fenêtre
    s = {k: par_essai(a[: fin + 1], vt, L) for k, a in A.items()}
    for k, a in A.items():
        x = np.sqrt(((a[30 : fin + 1 : L, 0] - vt[30 : fin + 1 : L, 0]) ** 2).mean())
        res[k] = [round(globale(s[k]), 1), *(round(float(q), 1) for q in np.quantile(s[k], (0.1, 0.9))), round(float(x), 1)]
        if simples:
            res[k].append(mediane(decrochage(a[fin], vt[fin], f)))
    e = s["ensemble"] - s["var4"]
    res["ecart"] = [round(float(e.mean()), 2), round(1.96 * float(e.std()) / 300**0.5, 2), round(100 * float((e > 0).mean()))]
    res["dispersion"] = round(float(np.sqrt(V[30:].mean())), 1)
    return res


# x prévu un peu plus tard : garder la dernière mesure, ou lancer le modèle depuis l’ensemble (300 essais, réglage du simulateur)
moyennes = ensemble(mt, 20, 1.05)[0][90]
futur, prevu = lancer(vt[90], 10), lancer(moyennes, 10)
rx = lambda e: round(float(np.sqrt((e**2).mean())), 1)
sortie["xPlusTard"] = [[k / 10, rx(mt[90] - futur[k - 1, 0]), rx(prevu[k - 1, 0] - futur[k - 1, 0])] for k in (1, 2, 5, 10)]
# x reconstruit après coup, au milieu de deux mesures : la droite entre les deux mesures
milieu = np.stack([avance(vt[k], 5)[0] for k in range(30, 60)])
sortie["interpolation"] = rx((mt[30:60] + mt[31:61]) / 2 - milieu)
regle = regler(juste, (1, 1.02, 1.05, 1.1), (2, 3), (0.5, 1, 2, 4), (0.01, 0.03, 0.1, 0.3))
sortie["duel"] = {"choix": regle["choix"], "fenetres": [round(regle["fenetres"][L], 1) for L in (2, 3)], **comparer(regle)}
sortie["modeleFaux"] = {"memesReglages": comparer(regle, faux, False)}
regle = regler(faux, (1.1, 1.2, 1.3, 1.4), (3,), (0.5, 1, 2, 4), (0.1, 0.3, 1, 3))
sortie["modeleFaux"] |= {"choix": regle["choix"], "nouveauxReglages": comparer(regle, faux, False)}
if "--complet" in sys.argv:  # hors JSON, une vingtaine de secondes de plus ; résultats cités dans la leçon et recopiés ici
    # fenêtre de 5 mesures au réglage du duel : l’erreur est 3,0, contre 1,5 pour 3 ; elle est donc laissée hors du choix
    print("fenêtre de 5", regler(juste, (1.02,), (5,), (0.5, 1, 2, 4), (0.1,))["fenetres"], file=sys.stderr)
    # σ faux de 10 %, réglages du duel. σ = 9 : 4D-Var 1,6, étendu 1,6, ensemble 1,6. σ = 11 : 1,6, 1,6 et 1,5.
    regle = regler(juste, (1.02,), (3,), (0.5, 2), (0.1,))
    for sigma in (9, 11):
        print(sigma, comparer(regle, lorenz(28.0, sigma), False), file=sys.stderr)
    # descente directe à 60 étapes au lieu de 30, fenêtre de 3 : 38,5 % d’échecs au lieu de 39,5
    J = ajuster(xb, mf[1:31], np.eye(3), 60)[1]
    print(100 * (J > Jv + 10).mean(), file=sys.stderr)  # Jv : resté à la fenêtre de 3
    # essais perdus sans inflation, autres hasards : 10 et 20 membres, mesures perturbées puis racine carrée
    for graine in range(3001, 3006):
        vg, mg = essais(400, graine)
        print(graine, [resume(*ensemble(mg, N, 1, perturbe=k), vg)[1] for k in (1, 2) for N in (10, 20)], file=sys.stderr)
print(json.dumps(sortie, ensure_ascii=False, indent=1))
