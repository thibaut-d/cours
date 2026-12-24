"""Valeurs de référence de la leçon « Simuler des particules ».

Écrites dans src/lib/simulateurs/references/simuler-des-particules.json par :
node scripts/verifier-code.mjs --ecrire simuler-des-particules
Unités réduites : σ = ε = m = k_B = 1. Les longues trajectoires sont chaotiques : on n’en garde que des conclusions.
Les moyennes longues de la leçon sortent du calcul en TypeScript (+ − × ÷ √ seulement), donc sont les mêmes partout ;
ce script les confirme avec un autre programme, à une décimale ou par oui et non.
"""
import json
import os
from math import exp, log, pi, sqrt

import numpy as np
from scipy.integrate import quad
from scipy.optimize import brentq, minimize_scalar
from scipy.sparse import csr_matrix

arr = lambda v, n: round(float(v), n) + 0.0
COUPURE = 2.5


# --- Potentiel, force, paire liée ---------------------------------------------------------------------------------
def U(d):
    return 4 * (d**-12 - d**-6)


def F(d):
    return 24 * (2 * d**-13 - d**-7)


fond = 2 ** (1 / 6)
creux = minimize_scalar(F, bounds=(1.1, 1.5), method="bounded", options={"xatol": 1e-10})
raideur = 4 * (156 * fond**-14 - 42 * fond**-8)
omega = sqrt(2 * raideur)  # masse réduite 1/2


def periode(ecart, h):
    """Durée d’une oscillation de deux particules liées, par Verlet, entre deux passages au plus loin."""
    d, v, f, t, passages = fond + ecart, 0.0, F(fond + ecart), 0.0, []
    while len(passages) < 11:
        avant = v
        v += h / 2 * 2 * f
        d += h * v
        f = F(d)
        v += h / 2 * 2 * f
        t += h
        if avant > 0 >= v:
            passages.append(t - h * v / (v - avant))
    return (passages[-1] - passages[0]) / 10


def collision(h, d=0.5):
    """Deux particules lâchées sans vitesse, trop proches : premier pas de Verlet."""
    v = h / 2 * F(d)
    return h * v, U(d), v * v  # chemin de chacune, énergie au départ, énergie de mouvement à mi-pas


# --- Dynamique, R boîtes à la fois --------------------------------------------------------------------------------
I, J = np.triu_indices(64, 1)
BILAN = np.zeros((len(I), 64))  # +1 pour la première particule de la paire, −1 pour la seconde
BILAN[np.arange(len(I)), I], BILAN[np.arange(len(I)), J] = 1, -1
BILAN = csr_matrix(BILAN.T)


def pousser(z, L):
    """Positions complexes (x + iy), une colonne par boîte : force et énergie de position."""
    e = z[I] - z[J]
    x, y = e.real, e.imag
    x, y = x - L * np.round(x / L), y - L * np.round(y / L)
    d2 = x * x + y * y
    s = np.where(d2 < COUPURE**2, d2, np.inf) ** -3.0
    w = 24 * (2 * s * s - s)
    u = (4 * (s * s - s) - U(COUPURE) * (s > 0)).sum(0)
    return BILAN @ (w / d2 * x) + 1j * (BILAN @ (w / d2 * y)), u


def lancer(R, L, T, graine):
    n, c = 64, 8
    z = np.array([(i % c + 0.5 + 1j * (i // c + 0.5)) * L / c for i in range(n)])
    v = np.random.default_rng(graine).normal(size=(n, R, 2)) @ [1, 1j]
    v -= v.mean(0)
    v *= np.sqrt(T * (n - 1) * 2 / (abs(v) ** 2).sum(0))
    return np.repeat(z[:, None], R, 1), v


def avancer(z, v, L, h, pas):
    f, u = pousser(z, L)
    suivi = [(u, (abs(v) ** 2).sum(0) / 2)]
    for _ in range(pas):
        v = v + h / 2 * f
        z = z + h * v
        f, u = pousser(z, L)
        v = v + h / 2 * f
        suivi.append((u, (abs(v) ** 2).sum(0) / 2))
    return z, v, np.array(suivi)


def ecarts_energie():
    sortie = []
    for h in (0.01, 0.005):
        z, v = lancer(8, 12.0, 1.0, 7)
        s = avancer(z, v, 12.0, h, round(4 / h))[2]
        e = s[:, 0] + s[:, 1]
        sortie.append(float((abs(e - e[0]).max(0) / 64).mean()))
    z, v = lancer(8, 12.0, 1.0, 7)
    with np.errstate(all="ignore"):
        s = avancer(z, v, 12.0, 0.04, 125)[2]
        e = s[:, 0] + s[:, 1]
        explose = int((~(abs(e - e[0]).max(0) / 64 < 1)).sum())
    return {"rapport_2h": arr(sortie[0] / sortie[1], 0), "petit": sortie[1] < 0.002, "h_004_explose": explose == 8}


def temperature():
    """Départ en réseau à T = 1 : température entre 5 et 15, moyenne de 8 boîtes. Marge : environ 0,02."""
    z, v = lancer(8, 12.0, 1.0, 11)
    z, v, _ = avancer(z, v, 12.0, 0.01, 500)
    T = avancer(z, v, 12.0, 0.01, 1000)[2][:, 1] / 63
    return {"moyenne_pres_de_1_36": bool(abs(T.mean() - 1.36) < 0.04), "instants_varient": bool(0.03 < T.std() / T.mean() < 0.08)}


# --- Gaz : premier écart à la loi des gaz parfaits ----------------------------------------------------------------
def B2(T):
    f = lambda d: (exp(-(U(d) - U(COUPURE)) / T) - 1) * d
    return -pi * (quad(f, 1e-2, 1)[0] + quad(f, 1, COUPURE)[0])


def B3(T, n=160, tours=181):
    """Groupes de trois : intégrale sur les deux distances à la première particule et l’angle entre elles."""
    f = lambda d: np.exp(-np.where(d < COUPURE, U(np.maximum(d, 0.3)) - U(COUPURE), 0) / T) - 1
    d = (np.arange(n) + 0.5) * COUPURE / n
    c = np.cos((np.arange(tours) + 0.5) * pi / tours)
    poids, total = f(d) * d * COUPURE / n, 0
    for a, p in zip(d, poids):
        total += p * (poids @ f(np.sqrt(np.maximum(a * a + d[:, None] ** 2 - 2 * a * d[:, None] * c, 0))).sum(1))
    return -4 * pi * pi / (3 * tours) * total


def exces(T, L):
    """Écart à la loi des gaz parfaits, en pour cent, pour 64 particules : paires, puis paires et groupes de trois."""
    paires = 100 * B2(T) * 63 / L**2
    return paires, paires + 100 * B3(T) * 63 * 62 / L**4


# --- Rebond d’un grain ----------------------------------------------------------------------------------------------
def rebond(e, k, h):
    """Choc de deux grains de masse 1, ressort k et amortisseur : rapport des vitesses, durée du contact."""
    l = -log(e)
    frein = 2 * l * sqrt(k / 2) / sqrt(pi**2 + l * l)
    d, v, t = 0.0, 1.0, 0.0  # enfoncement et sa vitesse, masse réduite 1/2
    while True:
        a = lambda d, v: -2 * (k * d + frein * v)
        k1, l1 = v, a(d, v)
        k2, l2 = v + h / 2 * l1, a(d + h / 2 * k1, v + h / 2 * l1)
        d2, v2 = d + h * k2, v + h * l2
        if d2 < 0:
            part = d / (d - d2)
            return -(v + part * (v2 - v)), t + part * h
        d, v, t = d2, v2, t + h


# --- Tas de grains : programme distinct de celui du site, grains versés un à un --------------------------------------
def tas(mu, sol, graine, n=60, k=1000.0, h=0.005, repos=10.0):
    g = np.random.default_rng(graine)
    demi = 20
    fixes = 2 * demi + 1 if sol else 0
    N = fixes + n
    R = np.concatenate([np.full(fixes, 0.5), g.uniform(0.45, 0.55, n)])
    z = np.concatenate([np.arange(-demi, demi + 1)[:fixes] - 0.5j, g.uniform(-0.75, 0.75, n) + 11j])
    v, w, m = np.full(N, -2.5j), np.zeros(N), 4 * R**2
    v[:fixes] = 0
    frein, kt, ressort = 0.55 * sqrt(k / 2), k / 2, np.zeros(N * N)
    ressort_sol, repere, actifs, chaque = np.zeros(N), None, fixes, round(0.5 / h)
    for t in range(round((n * 0.5 + repos) / h)):
        if t % chaque == 0 and actifs < N:
            actifs, repere = actifs + 1, None
            libre = (np.arange(N) >= fixes) & (np.arange(N) < actifs)
        if repere is None or (abs(z - repere) ** 2).max() > 0.04:
            repere = z.copy()
            d = abs(z[:, None] - z)
            i, j = np.nonzero(np.tril(d < R[:, None] + R + 0.4, -1))
            garde = libre[i] & (libre[j] | (j < fixes))
            i, j = i[garde], j[garde]
            c = i * N + j
        e = z[i] - z[j]
        d = abs(e)
        u = e / d
        enfonce = R[i] + R[j] - d
        touche = enfonce > 0
        r = (v[i] - v[j]) * u.conj()  # partie réelle : le long du contact ; imaginaire : en travers
        ut = r.imag - w[i] * R[i] - w[j] * R[j]
        fn = np.where(touche, np.maximum(0, k * enfonce - frein * r.real), 0)
        s = np.where(touche, ressort[c] + h * ut, 0)
        ft = np.clip(-kt * s - frein / 2 * ut, -mu * fn, mu * fn)
        ressort[c] = np.where(abs(-kt * s - frein / 2 * ut) > mu * fn, -ft / kt, s)
        f = (fn + 1j * ft) * u
        fx = np.bincount(i, f.real, N) - np.bincount(j, f.real, N)
        fy = np.bincount(i, f.imag, N) - np.bincount(j, f.imag, N) - m
        couple = -(np.bincount(i, ft * R[i], N) + np.bincount(j, ft * R[j], N))
        if not sol:
            enf = R - z.imag
            au_sol = enf > 0
            us = v.real + w * R
            fs = np.where(au_sol, np.maximum(0, k * enf - frein * v.imag), 0)
            q = np.where(au_sol, ressort_sol + h * us, 0)
            gs = np.clip(-kt * q - frein / 2 * us, -mu * fs, mu * fs)
            ressort_sol = np.where(abs(-kt * q - frein / 2 * us) > mu * fs, -gs / kt, q)
            fx, fy, couple = fx + gs, fy + fs, couple + gs * R
        v = v + h * libre * (fx + 1j * fy) / m
        w = w + h * libre * couple / (m * R**2 / 2)
        z = z + h * libre * v
    p = z[fixes:]
    p = p[p.imag > -1]  # les autres ont roulé hors du sol
    return float(p.imag.mean() / abs(p.real).mean())  # pente du tas


# --- Densité d’un fluide en particules ------------------------------------------------------------------------------
def noyau(q):
    """Spline cubique à une dimension ; q : distance divisée par la longueur de lissage."""
    return (max(0, 2 - q) ** 3 - 4 * max(0, 1 - q) ** 3) / 6


def densite(rang, n=41, a=1.0, lissage=1.2):
    """Rangée de n gouttes espacées de a, chacune de masse a : la vraie densité vaut 1."""
    return sum(a / lissage * noyau(abs(rang - j) * a / lissage) for j in range(n))


def arbre():
    """Même arbre que le programme de la leçon : somme de toutes les forces, exacte puis approchée."""
    chemin = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../contenu/superieur/simulation/simuler-des-particules/code/04-arbre.py")
    m = {}
    exec(open(chemin, encoding="utf8").read().split("essais = ")[0], m)  # les deux fonctions, sans les essais
    p = np.random.default_rng(2026).uniform(0, 1, (400, 2)) @ [1, 1j]
    noeud = m["planter"](p, 0j, 1.0)
    f = np.array([m["tirer"](x, noeud, 0.5)[0] for x in p])
    e = p[None] - p[:, None] + np.eye(400) * 1e9
    exacte = ((1 - np.eye(400)) * e / abs(e) ** 3).sum(1)
    return {"somme_exacte_nulle": bool(abs(exacte.sum()) < 1e-6 * abs(exacte).sum()), "somme_arbre_pour_mille": arr(1000 * abs(f.sum()) / abs(f).sum(), 1)}


if __name__ == "__main__":
    l1, l2, l3 = collision(0.005)
    e1, t1 = rebond(0.4, 2000, 1e-5)
    pentes = {nom: [tas(mu, sol, g) for g in (1, 2)] for nom, mu, sol in (("avec", 0.5, True), ("sans", 0.0, True))}
    lisse = tas(0.0, False, 1)
    pi2 = pi * COUPURE**2
    serre, large = exces(2.12, 32), exces(2.06, 45)
    choc = 4 * (156 * 0.9**-14 - 42 * 0.9**-8)  # raideur à 0,9 σ
    print(json.dumps({
        "potentiel": {"fond": arr(fond, 4), "attraction_max": [arr(creux.x, 3), arr(creux.fun, 3)], "coupure": [arr(U(COUPURE), 4), arr(F(COUPURE), 4)], "repousse_sur_attire": arr(F(1.0) / -creux.fun, 1)},
        "paire": {"raideur": arr(raideur, 2), "omega": arr(omega, 2), "pas_limite": arr(2 / omega, 3), "pas_limite_choc": arr(2 / sqrt(2 * choc), 3), "periode": arr(2 * pi / omega, 3), "verlet": arr(periode(0.002, 0.001), 3)},
        "trop_proches": {"U": arr(l2, 0), "saut": arr(l1, 1), "energie_fois": arr(l3 / l2, 0), "vitesse_juste": arr(sqrt(l2), 0)},
        "energie": ecarts_energie(),
        "temperature": temperature(),
        "vitesses": {"infini": [arr(100 * exp(-k), 1) for k in (1, 2, 3)], "n64": [arr(100 * (1 - k * 64 / 63 / 63) ** 62, 1) for k in (1, 2, 3)]},
        "gaz": {"B2": arr(B2(2.12), 3), "B3": arr(B3(2.12), 2), "exces": [arr(serre[0], 1), arr(large[0], 1)], "avec_triplets": [arr(serre[1], 1), arr(large[1], 1)], "boyle": arr(brentq(B2, 1, 2), 2)},
        "voisines": {"utiles": arr(0.6 * pi2, 1), "cases": arr(0.6 * 9 * COUPURE**2, 2), "liste": arr(0.6 * pi * 2.9**2, 1)},
        "arbre": arbre(),
        "rebond": {"e": arr(e1, 3), "duree": arr(t1, 3), "e_theorie": 0.4},
        "tas": {"frottement_plus_raide": min(pentes["avec"]) > 1.4 * max(pentes["sans"]), "sans_frottement_un_tas": min(pentes["sans"]) > 0.05, "sol_lisse_presque_plat": lisse < 0.03},
        "goutte": {"milieu": arr(densite(20), 3), "bord": arr(densite(0), 3), "second": arr(densite(1), 3)},
    }, ensure_ascii=False, indent=1))
