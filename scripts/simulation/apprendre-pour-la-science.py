"""Valeurs de référence de la leçon « Apprendre à partir de données scientifiques ».

Écrites dans src/lib/simulateurs/references/apprendre-pour-la-science.json par :
node scripts/verifier-code.mjs --ecrire apprendre-pour-la-science
Du béton inventé : q rapport eau sur ciment, t âge en jours, y résistance en MPa. Une gâchée = une recette, 12 cubes écrasés
à 3, 7, 28 et 90 jours, trois par âge. Écart type de 3 MPa d'une gâchée à l'autre, de 1 MPa d'un cube à l'autre.
Le JSON ne garde que des valeurs arrondies et des comptes : le dernier bit, différent d'une machine à l'autre, n'y paraît pas.

L'option --complet affiche en plus, sans toucher au JSON, ce qui serait trop long ici : autres graines, 150 autres campagnes,
rivaux mieux réglés. La leçon en cite des plages arrondies. Résultat en fin de fichier.
"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from itertools import combinations_with_replacement

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # de petites matrices : plusieurs fils ralentissent

import numpy as np
from scipy.linalg import cho_solve
from scipy.optimize import minimize
from scipy.special import ndtr

R = lambda v, n=1: round(float(v), n) + 0.0
L = lambda v, n=1: [R(a, n) for a in np.ravel(v)]
rms = lambda v, axe=None: np.sqrt(np.mean(np.square(v), axis=axe))
a_la_fois = lambda f, liste: list(ThreadPoolExecutor(4).map(f, liste))  # mêmes nombres, quatre calculs en même temps
ensemble = lambda f, liste: np.stack(a_la_fois(f, liste))
quad = lambda e: R(rms(e))  # erreur typique réunie de plusieurs campagnes


def vrai(q, t):
    """Résistance moyenne : loi d'Abrams, mauvais serrage du béton trop sec, durcissement de l'Eurocode 2."""
    return 140 * np.exp(-2.6 * q) * (1 - np.exp(-(q - 0.25) / 0.05)) * np.exp(0.25 * (1 - np.sqrt(28 / t)))


AGES = np.repeat([3, 7, 28, 90.0], 3)
NC = len(AGES)


def campagne(rng, n, bas=0.35, haut=0.65):
    q = np.repeat(rng.uniform(bas, haut, n), NC)
    t = np.tile(AGES, n)
    y = vrai(q, t) + np.repeat(rng.normal(0, 3, n), NC) + rng.normal(0, 1, n * NC)
    return np.stack([q, np.log(t)], -1), y


# --- Chapitre 1 : une recette (q = 0,5), un cube par gâchée, polynôme en ln t. Bruit total : racine de 3² + 1².
SIGMA = 10**0.5
LN90 = np.log(90)
courbe = lambda u: vrai(0.5, np.exp((u + 1) / 2 * LN90))
grille = np.linspace(-1, 1, 201)
base = lambda u, p: np.polynomial.legendre.legvander(u, p - 1)
BRUIT = np.round(np.random.default_rng(2026).normal(0, SIGMA, 80), 1)


def tailles(n):
    u = np.linspace(-1, 1, n)
    y = courbe(u) + BRUIT[:n]
    lignes = []
    for p in range(1, 11):
        M = np.linalg.pinv(base(u, p))
        biais = base(grille, p) @ M @ courbe(u) - courbe(grille)
        var = np.mean(np.sum((base(grille, p) @ M) ** 2, 1)) * SIGMA**2
        connu_moy = np.sqrt(rms(base(u, p) @ M @ courbe(u) - courbe(u)) ** 2 + SIGMA**2 * (n - p) / n)
        connue = rms(base(u, p) @ M @ y - y)
        neuve = np.sqrt(SIGMA**2 + rms(base(grille, p) @ M @ y - courbe(grille)) ** 2)
        lignes.append(dict(p=p, connue=R(connue, 2), neuve=R(neuve, 2), moyenne=[R(connu_moy), R(np.sqrt(SIGMA**2 + rms(biais) ** 2 + var))], biais=R(rms(biais)), dispersion=R(np.sqrt(var))))
    return lignes


courbes = dict(bruit=BRUIT.tolist(), dix=L(courbe(np.linspace(-1, 1, 10)) + BRUIT[:10]), tailles={str(n): tailles(n) for n in (10, 20, 40, 80)})

# --- 40 campagnes : 18 gâchées pour apprendre et choisir, 6 pour juger. Vraie erreur, sur une infinité de gâchées neuves :
# le bruit d'un cube neuf ne dépend pas de l'ajustement, donc erreur² = 3² + 1² + moyenne de (prédiction - vraie résistance)².
GA = 18
QU, TU = (v.ravel() for v in np.meshgrid(np.linspace(0.35, 0.65, 61), AGES[::3]))
VU, nu = vrai(QU, TU), len(QU)
neuf = lambda pred: np.sqrt(SIGMA**2 + rms(pred - VU, -1) ** 2)
num = np.arange(GA * NC)
par_gachee = [num // NC % 3 == f for f in range(3)]
melange = np.random.default_rng(3).permutation(GA * NC)
au_hasard = [np.isin(num, melange[f::3]) for f in range(3)]


class Lot:
    """nb campagnes tirées avec les graines [cle, 0], [cle, 1]… ; A pour apprendre et choisir, J pour juger, U partout."""

    def __init__(self, cle, nb):
        camp = [campagne(np.random.default_rng([cle, k]), 24) for k in range(nb)]
        self.X, self.Y = np.stack([c[0] for c in camp]), np.stack([c[1] for c in camp])
        self.nb, self.tous = nb, np.arange(nb)
        self.XA, self.YA, self.XJ, self.YJ = self.X[:, : GA * NC], self.Y[:, : GA * NC], self.X[:, GA * NC :], self.Y[:, GA * NC :]
        self.XU = np.broadcast_to(np.stack([QU, np.log(TU)], -1), (nb, nu, 2))

    def croisee(self, f, plis=par_gachee):
        return rms(np.stack([rms(f(self.XA[:, ~p], self.YA[:, ~p], self.XA[:, p]) - self.YA[:, p], -1) for p in plis]), 0)


ici40 = Lot(2026, 40)
NB, X, Y, XA, YA, XJ, YJ, XU, toutes = 40, ici40.X, ici40.Y, ici40.XA, ici40.YA, ici40.XJ, ici40.YJ, ici40.XU, ici40.tous


def echelle(A, y):
    return A.mean(1, keepdims=True), A.std(1, keepdims=True), y.mean(1)[:, None, None], y.std(1)[:, None, None]


def gauss(A, y, ou, l, s=0.3):
    """Processus gaussien, exponentielle carrée ; l en écarts types de chaque entrée : un nombre, ou un par entrée (et par campagne)."""
    m, e, my, sy = echelle(A, y)
    A, ou = (A - m) / e / l, (ou - m) / e / l
    k = lambda a, b: np.exp(a @ b.transpose(0, 2, 1) - (np.sum(a * a, -1)[..., None] + np.sum(b * b, -1)[:, None]) / 2)
    return (k(ou, A) @ np.linalg.solve(k(A, A) + s * s * np.eye(A.shape[1]), (y[..., None] - my) / sy) * sy + my)[..., 0]


def polynome(A, y, ou, degre, beta):
    m, e, my, _ = echelle(A, y)
    F = lambda x: np.stack([((x - m) / e)[..., 0] ** i * ((x - m) / e)[..., 1] ** j for i in range(degre + 1) for j in range(degre + 1 - i) if i + j], -1)
    B = F(A)
    mb = B.mean(1, keepdims=True)
    th = np.linalg.solve((B - mb).transpose(0, 2, 1) @ (B - mb) + beta**2 * np.eye(B.shape[-1]), (B - mb).transpose(0, 2, 1) @ (y[..., None] - my))
    return ((F(ou) - mb) @ th + my)[..., 0]


def loi(A, y, ou):
    """ln y = a + b q + d / racine(t), par moindres carrés."""
    F = lambda x: np.stack([np.ones(x.shape[:-1]), x[..., 0], np.exp(-x[..., 1] / 2)], -1)
    B = F(A)
    return np.exp(F(ou) @ np.linalg.solve(B.transpose(0, 2, 1) @ B, B.transpose(0, 2, 1) @ np.log(np.maximum(y, 1))[..., None]))[..., 0]


def sortie(P, x):
    W, b, v, c = P
    return np.tanh(x @ W + b) @ v + c


def descendre(x, y, m, tours, graines, alpha=lambda k: 0.1, vue=None, chaque=100, lot=16, bouge=None):
    """Gradient stochastique, mêmes lettres que la leçon. x : (essais, mesures, entrées). Une graine par bloc d'essais."""
    rngs = [np.random.default_rng(g) for g in graines]
    E, n, d = x.shape
    B = E // len(rngs)
    W, b, v = (np.concatenate(p) for p in zip(*[(g.normal(0, d**-0.5, (B, d, m)), g.uniform(-1, 1, (B, 1, m)), g.normal(0, 0.5 * m**-0.5, (B, m, 1))) for g in rngs]))
    c, r, notes = np.zeros((E, 1, 1)), np.arange(E)[:, None], []
    tirages = np.concatenate([g.integers(0, n, (tours, B, lot)).astype(np.int32) for g in rngs], 1)
    for k in range(1, tours + 1):
        i = tirages[k - 1]
        A, pas = x[r, i], alpha(k)
        H = np.tanh(A @ W + b)
        mu_y = 2 * (H @ v + c - y[r, i]) / lot
        mu_z = (mu_y @ v.transpose(0, 2, 1)) * (1 - H * H)
        W, b = W - pas * (A.transpose(0, 2, 1) @ mu_z), b - pas * mu_z.sum(1, keepdims=True)
        v, c = v - pas * (H.transpose(0, 2, 1) @ mu_y), c - pas * mu_y.sum(1, keepdims=True)
        if bouge:
            W, b, v, c = (bouge(p) for p in (W, b, v, c))
        if k % chaque == 0:
            notes.append(vue((W, b, v, c)))
    return notes


def reseau(A, y, ous, m, tours, graines=(7,), chaque=None, **options):
    """Prédictions en MPa aux endroits `ous`, tous les `chaque` tours."""
    mx, ex, my, sy = echelle(A, y)
    zs = [(o - mx) / ex for o in ous]
    return descendre((A - mx) / ex, (y[..., None] - my) / sy, m, tours, graines, vue=lambda P: [(sortie(P, z) * sy + my)[..., 0] for z in zs], chaque=chaque or tours, **options)


# --- Chapitre 2 : séparer au hasard ou par gâchée, avec un processus gaussien
LONGUEURS = (0.1, 0.2, 0.5, 1, 2, 4)
separer = dict(longueurs=LONGUEURS)
for nom, plis in (("gachee", par_gachee), ("hasard", au_hasard)):
    c = ensemble(lambda l: ici40.croisee(lambda a, b, o: gauss(a, b, o, l), plis), LONGUEURS)
    if nom == "gachee":
        CROISEE_UN = c  # le duel en a besoin aussi
    j = c.argmin(0)
    e = neuf(gauss(XA, YA, XU, np.array(LONGUEURS)[j][:, None, None]))
    separer[nom] = dict(croisee=[quad(v) for v in c], annoncee=quad(c[j, toutes]), reelle=quad(e), trop_belle=int(np.sum(c[j, toutes] < e)), choix=np.bincount(j, minlength=6).tolist())


def selection(rng, avant):
    """18 gâchées, 200 relevés sans aucun rapport : garde les 3 plus corrélés, avant ou après la séparation."""
    A, y, e = rng.normal(size=(GA, 200)), rng.normal(0, 3, GA), []
    meilleurs = lambda s: np.argsort(-abs((A[s] - A[s].mean(0)).T @ (y[s] - y[s].mean()) / A[s].std(0)))[:3]
    fixe = meilleurs(np.arange(GA))
    for f in range(3):
        te = np.arange(GA) % 3 == f
        c = fixe if avant else meilleurs(np.flatnonzero(~te))
        B = np.column_stack([np.ones(GA), A[:, c]])
        e.append(B[te] @ np.linalg.lstsq(B[~te], y[~te], rcond=None)[0] - y[te])
    return rms(e)


separer["selection"] = {n: quad([selection(np.random.default_rng([7, k]), a) for k in range(200)]) for n, a in (("avant", True), ("dedans", False))}

# --- Chapitre 4 : graines, choix sur le jeu de jugement, arrêt précoce
fois = lambda a, k: np.concatenate([a] * k)
dix = [d.reshape(10, NB, -1) for d in reseau(fois(XA, 10), fois(YA, 10), [fois(XJ, 10), fois(XU, 10)], 4, 1000, [[11, g] for g in range(10)])[0]]
dix = list(zip(*dix))
juge = np.stack([rms(d[0] - YJ, -1) for d in dix])
reel = np.stack([neuf(d[1]) for d in dix])
ici = np.abs(XU[0] - [0.5, np.log(28)]).sum(1).argmin()
g = juge.argmin(0)
graines = dict(
    reelle=quad(reel), juge_10_90=L(np.percentile(juge[0], [10, 90])), triche=quad(juge[g, toutes]), triche_reelle=quad(reel[g, toutes]),
    premiere=[L(np.sort(reel[:, 0])[[0, -1]]), L(np.sort(juge[:, 0])[[0, -1]])], ecart_ici=R(np.median(np.std([d[1][:, ici] for d in dix], 0, ddof=1))),
    ecart_moyen=R(np.mean(np.std([d[1] for d in dix], 0, ddof=1))), moyenne_des_dix=quad(neuf(np.mean([d[1] for d in dix], 0))))

A, B = ~par_gachee[2], par_gachee[2]  # 12 gâchées pour apprendre, 6 pour choisir
suivi = reseau(XA[:, A], YA[:, A], [XA[:, A], XA[:, B], XU], 12, 4000, chaque=100)
ap, ch, nv = np.stack([[rms(s[0] - YA[:, A], -1), rms(s[1] - YA[:, B], -1), neuf(s[2])] for s in suivi]).transpose(1, 0, 2)
j = ch.argmin(0)
arret = dict(
    apprendre=[quad(ap[i]) for i in (0, 9, 39)], arret=quad(nv[j, toutes]), fin=quad(nv[-1]), mieux=int(np.sum(nv[j, toutes] < nv[-1])),
    choisir=quad(ch[j, toutes]), tour=[int(v) for v in np.percentile(100 * (j + 1), [10, 50, 90], method="nearest")])

# --- Chapitre 5 : le duel. Au plus six réglages chacun ; mêmes plis, mêmes gâchées. La formule n'a pas de réglage.
REG_P = [(d, b) for d in (2, 3) for b in (0.1, 1, 3)]
REG_R = [(m, t) for m in (4, 12) for t in (300, 1000, 2500)]
COUPLES = [np.array(c) for c in ((4.0, 2.0), (4.0, 1.0), (8.0, 2.0), (8.0, 4.0), (2.0, 1.0), (2.0, 2.0))]  # longueur de q, longueur de ln t
ailleurs = np.array([[0.28, np.log(28)], [0.8, np.log(28)]])


def candidats(lot, graine=7, seul=None):
    """Pour chaque concurrent : numéro du réglage choisi, son erreur croisée, ses prédictions partout. `seul` limite aux noms donnés."""
    OU = np.concatenate([lot.XU, lot.XJ, np.broadcast_to(ailleurs, (lot.nb, 2, 2))], 1)
    simples = dict(loi=(lambda a, b, o, _: loi(a, b, o), [0]), polynome=(lambda a, b, o, p: polynome(a, b, o, *p), REG_P), gauss_un=(gauss, np.array(LONGUEURS)[:, None]), gauss=(gauss, np.array(COUPLES)))
    for nom, (f, reglages) in simples.items():
        if not seul or nom in seul:
            cv = CROISEE_UN if nom == "gauss_un" and lot is ici40 else ensemble(lambda p: lot.croisee(lambda a, b, o: f(a, b, o, p)), reglages)
            j = cv.argmin(0)
            yield nom, j, cv.min(0), f(lot.XA, lot.YA, OU, reglages[j][:, None]) if f is gauss else np.stack([f(lot.XA, lot.YA, OU, p) for p in reglages])[j, lot.tous]
    if seul and "reseau" not in seul:
        return
    vu = np.concatenate([lot.YA[:, p] for p in par_gachee])

    def entrainer(quoi):
        m, final = quoi
        if final:
            return [n[0] for n in reseau(lot.XA, lot.YA, [OU], m, 2500, [graine], chaque=100)]
        plis = reseau(*(np.concatenate([a[:, ~p] for p in par_gachee]) for a in (lot.XA, lot.YA)), [np.concatenate([lot.XA[:, p] for p in par_gachee])], m, 2500, [graine] * 3, chaque=100)
        return [rms(rms(n[0] - vu, -1).reshape(3, lot.nb), 0) for n in plis]

    cv4, pr4, cv12, pr12 = a_la_fois(entrainer, [(4, False), (4, True), (12, False), (12, True)])
    cv, pr = ([t[k] for t in deux for k in (2, 9, 24)] for deux in ((cv4, cv12), (pr4, pr12)))
    j = np.argmin(cv, 0)
    yield "reseau", j, np.min(cv, 0), np.stack(pr)[j, lot.tous]


def couverture(marge, ecart):
    """Part des cubes neufs dans prédiction ± marge ; ecart = prédiction - vraie moyenne."""
    return np.mean(ndtr((marge - ecart) / SIGMA) - ndtr((-marge - ecart) / SIGMA))


duel, reels, nj = {}, {}, XJ.shape[1]
for nom, j, cv, p in candidats(ici40):
    reels[nom], ju, ecart = neuf(p[:, :nu]), rms(p[:, nu : nu + nj] - YJ, -1), p[:, :nu] - VU
    duel[nom] = dict(
        croisee=quad(cv), juge=quad(ju), juge_10_90=L(np.percentile(ju, [10, 90])), reelle=R(rms(reels[nom]), 2), choix=np.bincount(j, minlength=6).tolist(),
        sec=[int(round(v)) for v in np.percentile(p[:, -2], [5, 50, 95])], mouille=[int(round(v)) for v in np.percentile(p[:, -1], [5, 50, 95])], dedans=R(couverture(1.96 * cv[:, None], ecart), 2))
    if nom == "reseau":
        tranche = lambda a, b: R(couverture(7, ecart[:, (QU > a - 1e-9) & (QU < b + 1e-9)]), 3)
        duel["sept"] = dict(partout=tranche(0.35, 0.65), centre=tranche(0.425, 0.575), sec=tranche(0.35, 0.37), mouille=tranche(0.63, 0.65))
duel["plancher"] = R(SIGMA)
devant = lambda r, a, b: int(np.sum(r[a] < r[b]))
duel["devant"] = dict(gauss_loi=devant(reels, "gauss", "loi"), loi_reseau=devant(reels, "loi", "reseau"), gauss_reseau=devant(reels, "gauss", "reseau"))
duel["vrai"] = L(vrai(np.array([0.28, 0.8]), 28))


# --- Un autre problème : six entrées, deux plis en biais.
def plis_en_biais(rng, n):
    D = np.linalg.qr(rng.normal(size=(6, 6)))[0][:2]
    f = lambda x: 40 + 10 * np.abs(x @ D[0]) + 10 * np.maximum(0, x @ D[1] - 0.3)
    x, xn = rng.uniform(-(3**0.5), 3**0.5, (n, 6)), rng.uniform(-(3**0.5), 3**0.5, (1000, 6))
    return x, f(x) + rng.normal(0, 1.5, n), xn, f(xn)


termes = [c for k in range(1, 4) for c in combinations_with_replacement(range(6), k)]


def cube(A, y, ou, reglages):
    F = lambda x: np.stack([np.prod(x[:, c], 1) for c in termes], 1)
    BT, OT, my = F(A), F(ou), y.mean()
    for degre, beta in reglages:
        g = np.array([len(c) <= degre for c in termes])
        B, mb = BT[:, g], BT[:, g].mean(0)
        yield (OT[:, g] - mb) @ np.linalg.solve((B - mb).T @ (B - mb) + beta**2 * np.eye(B.shape[1]), (B - mb).T @ (y - my)) + my


def vraisemblance(A, y, ou, n_max=200, directions=False):
    """Processus gaussien réglé par la vraisemblance des exemples : une longueur par entrée, l'amplitude et le bruit.
    Avec directions=True, une matrice 6 x 6 remplace les longueurs : il apprend aussi les directions utiles.
    Les réglages sont cherchés sur les n_max premiers exemples, puis tous servent à prédire."""
    m, e, my, sy, d = A.mean(0), A.std(0), y.mean(), y.std(), A.shape[1]
    A, ou, t = (A - m) / e, (ou - m) / e, (y - my) / sy
    a, ta = A[:n_max], t[:n_max]
    un = np.eye(len(a))

    def noyau(u, w):
        return np.exp(np.minimum(0, u @ w.T - (np.sum(u * u, 1)[:, None] + np.sum(w * w, 1)) / 2))

    def lire(p):
        return (p[: d * d].reshape(d, d) if directions else np.diag(np.exp(p[:d]))), np.exp(2 * p[-2]), np.exp(2 * p[-1]) + 1e-8

    def cout(p):
        M, s2, b2 = lire(p)
        K = s2 * noyau(a @ M, a @ M)
        C = np.linalg.cholesky(K + b2 * un)
        Ki = cho_solve((C, True), un)
        al = Ki @ ta
        G = np.outer(al, al) - Ki
        B = G * K
        dM = ((a.T * B.sum(1)) @ a - a.T @ B @ a) @ M
        return ta @ al / 2 + np.log(np.diag(C)).sum(), np.r_[dM.ravel() if directions else np.diag(dM) * np.diag(M), -B.sum(), -b2 * np.trace(G)]

    departs = [np.full(d, -np.log(3.0))] if not directions else [(np.eye(d) / 3 + 0.05 * np.random.default_rng(g).normal(size=(d, d))).ravel() for g in range(2)]
    p = min((minimize(cout, np.r_[p0, 0, np.log(0.2)], jac=True, method="L-BFGS-B", options=dict(maxiter=80)) for p0 in departs), key=lambda o: o.fun).x
    M, s2, b2 = lire(p)
    return s2 * noyau(ou @ M, A @ M) @ np.linalg.solve(s2 * noyau(A @ M, A @ M) + b2 * np.eye(len(A)), t) * sy + my


def six_entrees(n, graine=7, simples=True, reglages=((8, 3000), (20, 3000)), nb=8, **options):
    """Écart à la vraie réponse, tirage par tirage. Quatre cinquièmes pour apprendre, le reste pour choisir."""
    lot, na = [plis_en_biais(np.random.default_rng([5, n, k]), n) for k in range(nb)], n * 4 // 5
    un, yn, neufs = (np.stack([d[i] for d in lot]) for i in (0, 1, 2))
    pred = [s for bloc in a_la_fois(lambda r: reseau(un[:, :na], yn[:, :na], [np.concatenate([un[:, na:], neufs], 1)], r[0], r[1], [graine], chaque=r[1] // 3, **options), reglages) for s in bloc]
    regles = a_la_fois(lambda d: vraisemblance(d[0][:na], d[1][:na], np.concatenate([d[0][na:], d[2]])), lot) if simples else None
    notes = {}
    for k, (x, y, xn, v) in enumerate(lot):
        a, b, ou = x[:na], y[:na], np.concatenate([x[na:], xn])
        cands = dict(reseau=[p[0][k] for p in pred])
        if simples:
            cands["polynome"] = list(cube(a, b, ou, [(d, b_) for d in (2, 3) for b_ in (1, 3, 10)]))
            f = lambda r, ou: gauss(a[None], b[None], ou[None], *r)[0]
            r = min([(l, s) for l in (1.5, 3, 6) for s in (0.1, 0.3)], key=lambda r: rms(f(r, x[na:]) - y[na:]))
            cands["gauss_un"] = [f(r, ou)]
            cands["gauss"] = [regles[k]]
        for nom, ps in cands.items():
            p = min(ps, key=lambda p: rms(p[: n - na] - y[na:]))
            notes.setdefault(nom, []).append(rms(p[n - na :] - v))
    return {nom: np.array(e) for nom, e in notes.items()}


six = {n: six_entrees(n) for n in (100, 1000)}
plis6 = {str(n): {nom: R(rms(e), 2) for nom, e in t.items()} for n, t in six.items()}

# --- Exemple fait à la main : une entrée (1 ; 2), deux neurones, une mesure 1,2
W, b, v, c, x, y = np.array([[1, 0], [-0.25, 0.5]]), np.zeros(2), np.array([2, 1]), 0.0, np.array([1, 2]), 1.2
z = x @ W + b
h = np.tanh(z)
mu_y = 2 * (h @ v + c - y)
mu_z = mu_y * v * (1 - h * h)
main = dict(z=L(z, 3), h=L(h, 3), y=R(h @ v + c, 3), mu_y=R(mu_y, 3), mu_z=L(mu_z, 3), dW=L(np.outer(x, mu_z), 3), dv=L(mu_y * h, 3), perte=R((h @ v - y) ** 2, 3))
W2, b2, v2, c2 = W - 0.01 * np.outer(x, mu_z), b - 0.01 * mu_z, v - 0.01 * mu_y * h, c - 0.01 * mu_y
main["apres"] = R(np.tanh(x @ W2 + b2) @ v2 + c2, 3)

# --- La première campagne, entraînée comme dans code/04-entrainer.py (mêmes graines) : elle sert aux images
def premiere():
    x, y = X[0], Y[0][:, None]
    A, C, J = slice(0, 144), slice(144, 216), slice(216, 288)
    mx, ex, my, sy = x[A].mean(0), x[A].std(0), y[A].mean(), y[A].std()
    z, rng = (x - mx) / ex, np.random.default_rng(1)
    P = rng.normal(0, 0.7, (2, 12)), rng.uniform(-1, 1, 12), rng.normal(0, 0.15, (12, 1)), 0.0
    rep = lambda P, z: sortie(P, z) * sy + my
    E = lambda P, s: rms(rep(P, z[s]) - y[s])
    notes, mieux = [], (np.inf,)
    for tour in range(1, 4001):
        i = rng.integers(0, 144, 16)
        W, b, v, c = P
        h = np.tanh(z[i] @ W + b)
        mu_y = 2 * (h @ v + c - (y[i] - my) / sy) / 16
        mu_z = mu_y @ v.T * (1 - h**2)
        P = W - 0.1 * z[i].T @ mu_z, b - 0.1 * mu_z.sum(0), v - 0.1 * h.T @ mu_y, c - 0.1 * mu_y.sum()
        if tour % 100 == 0:
            notes.append([R(E(P, A)), R(E(P, C))])
            if E(P, C) < mieux[0]:
                mieux = E(P, C), tour, P
    _, tour, P = mieux
    pred = lambda q, t: rep(P, (np.stack([q, np.log(t)], -1) - mx) / ex)[:, 0]
    q = np.linspace(0.27, 0.85, 59)
    ecarts = (y[:, 0] - pred(X[0][:, 0], np.exp(X[0][:, 1]))).reshape(24, NC).mean(1)
    return dict(
        q=L(X[0][::NC, 0], 3), a28=L(Y[0].reshape(24, NC)[:, 6:9].mean(1)), suivi=notes, tour=tour, choisir=R(E(P, C)), juger=R(E(P, J)), ecarts=L(ecarts),
        reelle=R(np.sqrt(SIGMA**2 + rms(pred(QU, TU) - VU) ** 2)), courbe=L(pred(q, 28 + 0 * q)), sec=R(pred(np.array([0.28]), np.array([28.0]))[0]), mouille=R(pred(np.array([0.8]), np.array([28.0]))[0]))


exemple = premiere()


def complet():
    """Ce que la leçon cite comme plages : rien n'entre dans le JSON."""
    aff = lambda *t: print(*t, flush=True)
    tranches = dict(partout=(0.35, 0.65), centre=(0.425, 0.575), sec=(0.35, 0.37), mouille=(0.63, 0.65))

    def un_duel(lot, graine, connus=None, noms=None):
        e = dict(connus or {})
        for nom, _, cv, p in candidats(lot, graine, noms):
            e[nom] = neuf(p[:, :nu])
            if nom == "reseau":
                ec = p[:, :nu] - VU
                aff("   réseau, marge de 7 MPa :", {k: R(couverture(7, ec[:, (QU > a - 1e-9) & (QU < b + 1e-9)]), 3) for k, (a, b) in tranches.items()}, "1,96 E :", R(couverture(1.96 * cv[:, None], ec), 3))
        noms = ("loi", "polynome", "gauss", "reseau")
        aff("   ", {k: R(rms(v), 2) for k, v in e.items()}, "premiers", dict(zip(noms, np.bincount(np.stack([e[k] for k in noms]).argmin(0), minlength=4).tolist())))
        aff("    devant :", {f"{a} < {b}": devant(e, a, b) for a, b in (("gauss", "loi"), ("loi", "reseau"), ("gauss", "reseau"), ("gauss_un", "reseau"))})
        return e

    aff("1. Béton, mêmes 40 campagnes, autres graines du réseau")
    for graine in range(7, 15):
        aff("  graine", graine)
        un_duel(ici40, graine, reels, ["reseau"])
    aff("2. Béton, 150 autres campagnes")
    autre = Lot(99, 150)
    un_duel(autre, 7)
    cv = np.stack([autre.croisee(lambda a, b, o: gauss(a, b, o, l)) for l in LONGUEURS])
    e = neuf(gauss(autre.XA, autre.YA, autre.XU, np.array(LONGUEURS)[cv.argmin(0)][:, None, None]))
    aff("   séparer par gâchée : annoncée", R(rms(cv.min(0)), 2), "réelle", R(rms(e), 2), "trop belle", int(np.sum(cv.min(0) < e)))
    for n in (100, 1000):
        aff("3. Six entrées,", n, "exemples, autres graines du réseau")
        for graine in range(7, 15):
            e = six_entrees(n, graine, simples=False)["reseau"]
            aff("  graine", graine, R(rms(e), 2), "devant", {k: int(np.sum(e < v)) for k, v in six[n].items() if k != "reseau"})
        lot = [plis_en_biais(np.random.default_rng([5, n, k]), n) for k in range(8)]
        for nom, o in (("une longueur par entrée, tous les exemples", dict(n_max=800)), ("directions apprises", dict(n_max=800, directions=True))):
            aff("   processus gaussien,", nom, R(rms([rms(vraisemblance(x[: n * 4 // 5], y[: n * 4 // 5], xn, **o) - v) for x, y, xn, v in lot]), 3))
    aff("4. Six entrées, 1000 exemples, réseau mieux réglé : 12 réglages, 20 000 tours, lots de 32, pas décroissant")
    for graine in (7, 8, 9):
        e = six_entrees(1000, graine, simples=False, reglages=[(m, 19998) for m in (8, 20, 40, 60)], lot=32, alpha=lambda k: 0.1 * (1 - k / 20000))["reseau"]
        aff("  graine", graine, R(rms(e), 2))
    aff("5. Dernier chiffre dérangé à chaque tour : réglages multipliés par 1 ± 4e-16, plus grand écart de prédiction, en MPa, après 4000 tours")
    normal = reseau(XA, YA, [XU], 12, 4000)[-1][0]
    for g in range(3):
        h = np.random.default_rng(g)
        aff("   ", f"{np.max(np.abs(reseau(XA, YA, [XU], 12, 4000, bouge=lambda p: p * (1 + 4e-16 * h.choice([-1, 1], p.shape)))[-1][0] - normal)):.0e}")


if __name__ == "__main__":
    if "--complet" in sys.argv:
        complet()
    else:
        print(json.dumps(dict(courbes=courbes, separer=separer, graines=graines, arret=arret, duel=duel, six=plis6, main=main, exemple=exemple), ensure_ascii=False))

# Résultat de : uv run --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/apprendre-pour-la-science.py --complet
# (24 décembre 2026, 5 min 30 s)
# 1. Béton, 40 campagnes, graines 7 à 14 : réseau 3,58 à 3,71 MPa ; formule devant lui 23 à 29 fois, processus gaussien 32 à 37 fois.
#    Réseau premier des quatre 1 à 7 fois. Marge de 7 MPa : 94,1 à 94,9 % en moyenne, 90 à 91 % pour q de 0,35 à 0,37, 92 à 93 % de 0,63 à 0,65.
#    Marge de 1,96 E : 92,3 à 93,2 %.
# 2. 150 autres campagnes : processus gaussien 3,41 (une seule longueur 3,51), formule 3,47, réseau 3,59, polynôme 3,60.
#    Processus gaussien devant la formule 103 fois, formule devant le réseau 104 fois. Séparer par gâchée : annoncée 3,53, réelle 3,51, trop belle 76 fois.
# 3. Six entrées, graines 7 à 14 : réseau 2,86 à 3,41 (100 exemples), 1,21 à 1,29 (1000). Processus gaussien réglé sur tous les exemples :
#    une longueur par entrée 2,41 et 1,24 ; directions apprises 1,92 et 0,65.
# 4. Réseau mieux réglé, 1000 exemples : 0,93 à 0,94.
# 5. Dernier chiffre dérangé : moins de 1e-12 MPa.
