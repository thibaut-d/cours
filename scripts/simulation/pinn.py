"""Valeurs de référence de la leçon « Réseaux informés par la physique ».

Écrites dans src/lib/simulateurs/references/pinn.json par : node scripts/verifier-code.mjs --ecrire pinn
Équation : u_t = a u_xx sur x et t de 0 à 1, a = 0,1 ; départ sin(k pi x), bords à zéro. Unités : x en parts d'un mur de 20 cm,
t en parts de 5 000 s, u en parts de 5 °C ; a = 8e-7 m²/s x 5 000 s / (0,2 m)². Solution exacte : sin(k pi x) exp(-a (k pi)² t).

L'entraînement (environ une heure) n'est pas refait ici : ses poids arrondis et le relevé de tous les départs au hasard
sont dans pinn-poids.json. Ce programme relit les poids, recalcule erreur, perte, plancher et plafond, puis refait le duel et le
problème inverse du solveur. Pour tout réentraîner et réécrire pinn-poids.json :
    uv run --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/pinn.py --entrainer
Les temps de calcul de la leçon s'affichent avec --temps ; ils n'entrent jamais dans le JSON.

Protocole écrit avant le relevé : 30 neurones, 400 points de collocation, 20 points au départ et sur chaque bord, 300 tours de
Levenberg, dix départs (graines 2026 à 2035), aucun écarté. Réussite : E sous 5 %. Après relecture : cent départs (graines 2026 à 2125)
pour quatre arches au poids 100, car dix départs sans échec y cachaient une part d'échecs réelle.
"""
import functools
import json
import os
import sys
import time
from pathlib import Path

os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")

import numpy as np
from scipy.linalg import cho_factor, cho_solve, cho_solve_banded, cholesky_banded
from scipy.optimize import least_squares, minimize
from scipy.stats import beta

FICHIER = Path(__file__).with_name("pinn-poids.json")
A = 0.1
GRAINES = range(2026, 2036)
CENT = range(2026, 2126)  # quatre arches, poids 100 : série longue, fixée avant le calcul
exact = lambda x, t, k=1, a=A: np.sin(k * np.pi * x) * np.exp(-a * (k * np.pi) ** 2 * t)
rms = lambda v: float(np.sqrt(np.mean(np.square(v))))


def R(v, chiffres=2):
    """Arrondi à quelques chiffres significatifs."""
    v = float(v)
    return float(f"{v:.{chiffres - 1}e}") + 0.0


# --- Le réseau : u = somme v tanh(p x + q t + b) + c ; réglages rangés p, q, b, v, c.
def lire(th):
    m = (len(th) - 1) // 4
    return th[:m], th[m : 2 * m], th[2 * m : 3 * m], th[3 * m : 4 * m], th[-1]


def hasard(m, graine):
    rng = np.random.default_rng(graine)
    pente = rng.normal(0, 1, (2, m)) * np.array([[4], [2]])
    b = -(pente * rng.uniform(0, 1, (2, m))).sum(0)  # chaque marche passe par un point du domaine
    return np.concatenate([pente.ravel(), b, rng.normal(0, 1, m) / np.sqrt(m), [0]])


def valeur(th, X, jac=False):
    p, q, b, v, c = lire(th)
    h = np.tanh(X[:, :1] * p + X[:, 1:] * q + b)
    if not jac:
        return h @ v + c
    d = (1 - h * h) * v
    return h @ v + c, np.hstack([d * X[:, :1], d * X[:, 1:], d, h, np.ones((len(X), 1))])


def residu(th, X, jac=False, a=A):
    """r = u_t - a u_xx, dérivées exactes de tanh ; jacobienne selon les réglages."""
    p, q, b, v, _ = lire(th)
    h = np.tanh(X[:, :1] * p + X[:, 1:] * q + b)
    d = 1 - h * h
    s = -2 * h * d
    g = d * q - a * s * p**2
    if not jac:
        return g @ v
    z = (s * q - a * d * (6 * h * h - 2) * p**2) * v
    return g @ v, np.hstack([z * X[:, :1] - 2 * a * s * p * v, z * X[:, 1:] + d * v, z, g, np.zeros((len(X), 1))])


# --- Points : n x n points de collocation ; serre=2 les rapproche du départ (t = s²).
def points(n, serre=2):
    s = (np.arange(n) + 0.5) / n
    dedans = np.stack(np.meshgrid(s, s**serre, indexing="ij"), -1).reshape(-1, 2)
    x, t = np.linspace(0, 1, 20), np.arange(1, 21) / 20
    return dedans, np.stack([x, 0 * x], 1), np.vstack([np.stack([0 * t, t], 1), np.stack([0 * t + 1, t], 1)])


def probleme(k, w, n=20, serre=2):
    """Fonction ecarts(th, jac) dont la somme des carrés est la perte L = moy r² + w (moy départ² + moy bords²)."""
    D, P0, PB = points(n, serre)
    P = np.vstack([P0, PB])
    y = np.r_[np.sin(k * np.pi * P0[:, 0]), 0 * PB[:, 0]]
    sw = np.sqrt(w / np.r_[np.full(len(P0), len(P0)), np.full(len(PB), len(PB))])
    sr = len(D) ** -0.5

    def ecarts(th, jac=False):
        if not jac:
            return np.r_[sr * residu(th, D), sw * (valeur(th, P) - y)]
        r, Jr = residu(th, D, True)
        u, Ju = valeur(th, P, True)
        return np.r_[sr * r, sw * (u - y)], np.vstack([sr * Jr, sw[:, None] * Ju])

    return ecarts


def exacts(k, n=20):
    """Départ et bords exacts : u = sin(k pi x) + t x (1 - x) N ; la perte ne contient plus que le résidu."""
    D = points(n)[0]
    x, t = D[:, :1], D[:, 1:]
    g, gt, gx, gxx = t * x * (1 - x), x * (1 - x), t * (1 - 2 * x), -2 * t
    source = (A * (k * np.pi) ** 2 * np.sin(k * np.pi * x))[:, 0]
    sr = len(D) ** -0.5

    def ecarts(th, jac=False):
        p, q, b, v, c = lire(th)
        h = np.tanh(x * p + t * q + b)
        d = 1 - h * h
        s = -2 * h * d
        c0 = gt - A * gxx
        G = c0 * h + (g * q - 2 * A * gx * p) * d - A * g * p**2 * s
        r = sr * (G @ v + (c0 * c)[:, 0] + source)
        if not jac:
            return r
        z = (c0 * d + (g * q - 2 * A * gx * p) * s - A * g * p**2 * d * (6 * h * h - 2)) * v
        return r, sr * np.hstack([z * x - 2 * A * (gx * d + g * p * s) * v, z * t + g * d * v, z, G, c0])

    return ecarts


forme_exacte = lambda th, X, k: np.sin(k * np.pi * X[:, 0]) + X[:, 1] * X[:, 0] * (1 - X[:, 0]) * valeur(th, X)


def levenberg(ecarts, th, tours=300, stop=None):
    """Moindres carrés de Levenberg ; le frein lam baisse après un succès, monte après un refus."""
    lam = 1e-2
    e, J = ecarts(th, True)
    f = e @ e
    for i in range(tours):
        H, g = J.T @ J, J.T @ e
        for _ in range(12):
            essai = th - cho_solve(cho_factor(H + lam * np.eye(len(th))), g)
            ee = ecarts(essai)
            if ee @ ee < f:
                break
            lam *= 4
        else:
            break
        th, f, lam = essai, ee @ ee, max(lam / 3, 1e-15)
        if stop and stop(th):
            return th, f, i + 1
        e, J = ecarts(th, True)
    return th, f, None if stop else i + 1


# --- Juger : E (%) sur 41 x 41 points ; plancher et plafond, calculés sans la solution exacte.
GX, GT = (v.ravel() for v in np.meshgrid(np.linspace(0, 1, 41), np.linspace(0, 1, 41), indexing="ij"))
G = np.stack([GX, GT], 1)
XS, TS = np.linspace(0, 1, 101), np.linspace(0, 1, 101) ** 2
S = np.stack(np.meshgrid(XS, TS, indexing="xy"), -1).reshape(-1, 2)  # lignes : instants


def erreur(u, k):
    e = u - exact(GX, GT, k)
    return 100 * rms(e) / rms(exact(GX, GT, k)), float(abs(e).max())


def encadrer(th, k):
    """Plancher : pire écart au départ et aux bords, déjà connus. On ajoute la somme dans le temps du pire résidu : plafond."""
    bord = max(
        abs(valeur(th, np.stack([XS, 0 * XS], 1)) - np.sin(k * np.pi * XS)).max(),
        abs(valeur(th, np.stack([0 * TS, TS], 1))).max(),
        abs(valeur(th, np.stack([0 * TS + 1, TS], 1))).max(),
    )
    pire = abs(residu(th, S)).reshape(len(TS), len(XS)).max(1)
    return float(bord), float(bord + np.trapezoid(pire, TS))


def fiche(th, k, w, n=20, serre=2):
    e = probleme(k, w, n, serre)(th)
    E = erreur(valeur(th, G), k)[0]
    pire = abs(valeur(th, S) - exact(*S.T, k)).max()
    bas, haut = encadrer(th, k)
    return dict(perte=R(e @ e), E=R(E), pire=R(pire), plancher=R(bas), plafond=R(haut), residu=R(rms(residu(th, S)[101:])))


# --- Crank-Nicolson, N intervalles en x et en t
def solveur(k, nx, nt, a=A):
    x = np.linspace(0, 1, nx + 1)
    r = a * nx * nx / nt / 2
    bandes = np.vstack([np.full(nx - 1, -r), np.full(nx - 1, 1 + 2 * r)])
    c = cholesky_banded(bandes)
    U = np.zeros((nt + 1, nx + 1))
    U[0, 1:-1] = np.sin(k * np.pi * x[1:-1])
    for j in range(nt):
        u = U[j]
        U[j + 1, 1:-1] = cho_solve_banded((c, False), u[1:-1] + r * (u[:-2] - 2 * u[1:-1] + u[2:]))
    return U


def erreur_solveur(k, N):
    """E du solveur sur les mêmes 41 x 41 points que le réseau, par interpolation linéaire entre les nœuds."""
    s, x = np.linspace(0, 1, 41), np.linspace(0, 1, N + 1)
    V = np.array([np.interp(s, x, u) for u in solveur(k, N, N)])
    V = np.array([np.interp(s, x, u) for u in V.T])
    return erreur(V.ravel(), k)[0]


# Duel : k, cible (%), poids, points, serrage. Réglages du réseau choisis après essais sur les graines 2026 à 2035 ;
# le duel emploie vingt autres départs, fixés d'avance.
DUEL = ((1, 0.1, 1, 12, 1), (2, 0.1, 10, 20, 2), (4, 5.0, 100, 20, 2))
DEPARTS_DUEL = range(2036, 2056)


@functools.lru_cache
def plus_petite(k, cible):
    """Plus petit N dont l'erreur, comme celle de tous les N suivants jusqu'à 80, reste sous la cible."""
    bons = [erreur_solveur(k, N) < cible for N in range(4, 81)]
    return 4 + len(bons) - next((i for i, v in enumerate(reversed(bons)) if not v), len(bons))


def operations(k, cible, n, tours):
    """Multiplications, comptées au plus bas pour le réseau (JᵀJ et Cholesky seulement, un essai par tour)."""
    N = plus_petite(k, cible)
    return R(6 * N * N, 1), R(tours * ((n * n + 60) * 121**2 / 2 + 121**3 / 6), 1)


# --- Problème inverse : a inconnu, 15 mesures, bruit d'écart type 0,02 (0,1 °C)
SONDES = np.array([[x, t] for x in (0.25, 0.5, 0.75) for t in (0.2, 0.4, 0.6, 0.8, 1.0)])
releves = lambda g: np.round(exact(*SONDES.T) + np.random.default_rng(3000 + g).normal(0, 0.02, 15), 3)


def par_solveur(y):
    f = lambda q: solveur(1, 40, 40, np.exp(q[0]))[[8, 16, 24, 32, 40]][:, [10, 20, 30]].T.ravel() - y
    return float(np.exp(least_squares(f, [np.log(0.05)]).x[0]))


def par_reseau(y, graine, wd):
    """Même perte, plus wd fois la moyenne des carrés des écarts aux mesures ; ln a est un réglage de plus."""
    D, P0, PB = points(12, 1)
    P = np.vstack([P0, PB, SONDES])
    but = np.r_[np.sin(np.pi * P0[:, 0]), 0 * PB[:, 0], y]
    sw = np.sqrt(np.r_[np.full(20, 1 / 20), np.full(40, 1 / 40), np.full(15, wd / 15)])
    sr = len(D) ** -0.5

    def ecarts(tq, jac=False):
        th, a = tq[:-1], np.exp(tq[-1])
        if not jac:
            return np.r_[sr * residu(th, D, a=a), sw * (valeur(th, P) - but)]
        r, Jr = residu(th, D, True, a)
        u, Ju = valeur(th, P, True)
        p, q, b, v, _ = lire(th)
        h = np.tanh(D[:, :1] * p + D[:, 1:] * q + b)
        uxx = (-2 * h * (1 - h * h) * p**2) @ v
        return np.r_[sr * r, sw * (u - but)], np.vstack([np.c_[sr * Jr, -sr * a * uxx], np.c_[sw[:, None] * Ju, 0 * sw]])

    return float(np.exp(levenberg(ecarts, np.r_[hasard(20, graine), np.log(0.05)], 200)[0][-1]))


# --- Entraînements : tout ce qui est long, une fois pour toutes
K, W = (1, 2, 4, 8), (0.01, 1, 100)


def entrainer():
    poids, releve, t0 = {}, {}, time.perf_counter()

    def serie(nom, k, w, n=20, serre=2, m=30, garder=False, graines=GRAINES):
        lot = []
        for g in graines:
            th = levenberg(probleme(k, w, n, serre), hasard(m, g))[0]
            if garder and g == 2026:
                poids[nom] = [R(v, 6) for v in th]
            lot.append(fiche(th, k, w, n, serre) | dict(E=R(erreur(valeur(th, G), k)[0], 3)))
        releve[nom] = {c: [l[c] for l in lot] for c in lot[0] if c != "pire"}
        print(f"{time.perf_counter() - t0:5.0f} s  {nom}  E {releve[nom]['E']}", file=sys.stderr, flush=True)

    for k in K:
        for w in W:
            serie(f"k{k} w{w}", k, w, garder=True)
    for w in (10, 1000):
        serie(f"k4 w{w}", 4, w)
    for k in (1, 2):
        for n in (4, 6, 8, 12, 20):
            serie(f"k{k} n{n}", k, 1, n, 1, garder=n == 4)
    serie("k4 regulier", 4, 100, 20, 1, garder=True, graines=CENT)
    serie("k4 cent", 4, 100, graines=CENT)
    for k in (4, 8):
        serie(f"k{k} m60", k, 100, m=60, garder=k == 4)
    for k in (1, 2, 4):
        lot = []
        for g in GRAINES:
            th = levenberg(exacts(k), hasard(30, g))[0]
            lot.append(R(erreur(forme_exacte(th, G, k), k)[0]))
        releve[f"k{k} exacts"] = dict(E=lot)
        print(f"{time.perf_counter() - t0:5.0f} s  exacts {k} {lot}", file=sys.stderr, flush=True)
    # Même perte (k = 2, w = 1), mêmes départs, quatre descentes ; pour les deux premières, le meilleur de plusieurs pas.
    ec = probleme(2, 1)
    E2 = lambda th: R(erreur(valeur(th, G), 2)[0])

    def perte(th):
        e, J = ec(th, True)
        return e @ e, 2 * J.T @ e

    methodes = dict(gradient=[], adam=[], bfgs=[], levenberg=releve["k2 w1"]["E"][:5])
    for g in range(2026, 2031):
        depart, essais = hasard(30, g), []
        for pas in (0.01, 0.02, 0.03):
            th = depart
            for _ in range(5000):
                f, d = perte(th)
                if not f < 1e6:
                    break
                th = th - pas * d
            essais.append((f if f < 1e6 else np.inf, E2(th) if f < 1e6 else np.inf))
        methodes["gradient"].append(min(essais)[1])
        essais = []
        for pas in (0.001, 0.003, 0.01):
            th, m1, m2 = depart, 0, 0
            for i in range(1, 5001):
                f, d = perte(th)
                m1, m2 = 0.9 * m1 + 0.1 * d, 0.999 * m2 + 0.001 * d * d
                th = th - pas * m1 / (1 - 0.9**i) / (np.sqrt(m2 / (1 - 0.999**i)) + 1e-8)
            essais.append((f, E2(th)))
        methodes["adam"].append(min(essais)[1])
        methodes["bfgs"].append(E2(minimize(perte, depart, jac=True, method="BFGS", options=dict(maxiter=2000, gtol=1e-9)).x))
    releve["methodes"] = methodes
    print(methodes, file=sys.stderr, flush=True)
    releve["inverse"] = {str(wd): [round(par_reseau(releves(g), 2026 + g, wd), 4) for g in range(30)] for wd in (0.01, 1, 100)}
    for nom, f in COMPLEMENTS.items():
        releve[nom] = f()
        print(f"{time.perf_counter() - t0:5.0f} s  {nom} {releve[nom]}", file=sys.stderr, flush=True)
    ecrire(poids, releve)


# --- Compléments : ce que les essais séparent, ou non, dans l'échec à huit arches
def recopier(k):
    """Sans équation : le réseau recopie la solution exacte aux 460 mêmes points."""
    P = np.vstack(points(20))
    y = exact(*P.T, k)

    def ecarts(th, jac=False):
        if not jac:
            return (valeur(th, P) - y) / len(P) ** 0.5
        u, J = valeur(th, P, True)
        return (u - y) / len(P) ** 0.5, J / len(P) ** 0.5

    return ecarts


def essais(perte, etapes, tours, graines):
    """E à huit arches (ou à la dernière étape), en repartant chaque fois du réseau de l'étape d'avant."""
    lot = []
    for g in graines:
        th = hasard(30, g)
        for k in etapes:
            th = levenberg(perte(k), th, tours)[0]
        lot.append(R(erreur(valeur(th, G), etapes[-1])[0]))
    return lot


def spectre():
    """La courbe de 20-spectre.py, apprise par Levenberg en 100 tours : pire part apprise ; et parts au tour 0."""
    x = np.linspace(0, 1, 101)
    S1 = np.sin(np.pi * np.outer(x, K))
    pires, debut = [], []
    for g in GRAINES:
        rng = np.random.default_rng(g)
        p = rng.normal(0, 4, 30)
        th = np.r_[p, -p * rng.uniform(0, 1, 30), rng.normal(0, 1, 30) / 30**0.5, 0.0]

        def ecarts(th, jac=False):
            p, b, v = th[:-1].reshape(3, 30)
            h = np.tanh(np.outer(x, p) + b)
            e = (h @ v + th[-1] - S1.sum(1)) / 101**0.5
            if not jac:
                return e
            d = (1 - h * h) * v
            return e, np.c_[d * x[:, None], d, h, np.ones(101)] / 101**0.5

        parts = lambda th: 2 * (ecarts(th) * 101**0.5 + S1.sum(1)) @ S1 / 101
        debut.append(round(float(parts(th)[3]), 2))
        pires.append(round(float(abs(parts(levenberg(ecarts, th, 100)[0]) - 1).max()), 3))
    return dict(ecart_pire=pires, huit_au_depart=debut)


def vallee():
    """Gradient simple, k = 2, w = 1 : angle entre deux pentes successives, et courbures au départ."""
    ec, sortie = probleme(2, 1), dict(cosinus=[], negatifs=[], raide=[], mediane=[])
    for g in range(2026, 2031):
        th, avant, cos = hasard(30, g), None, []
        v = np.linalg.eigvalsh(2 * ec(th, True)[1].T @ ec(th, True)[1])
        sortie["raide"].append(R(v[-1])), sortie["mediane"].append(R(np.median(v)))
        for _ in range(5000):
            e, J = ec(th, True)
            d = 2 * J.T @ e
            if avant is not None:
                cos.append(d @ avant / np.linalg.norm(d) / np.linalg.norm(avant))
            avant, th = d, th - 0.01 * d
        sortie["cosinus"].append(round(float(np.median(cos)), 3)), sortie["negatifs"].append(round(float(np.mean(np.array(cos) < 0)), 3))
    return sortie


def tours_duel():
    """Tours de Levenberg pour passer sous la cible, 600 au plus (null : jamais atteinte)."""
    return {
        str(k): [levenberg(probleme(k, w, n, s), hasard(30, g), 600, lambda th: erreur(valeur(th, G), k)[0] < cible)[2] for g in DEPARTS_DUEL]
        for k, cible, w, n, s in DUEL
    }


VINGT, PEU_A_PEU = range(2026, 2046), range(1, 9)
COMPLEMENTS = {
    "duel": tours_duel,
    "spectre": spectre,
    "vallee": vallee,
    "recopie k4": lambda: essais(recopier, [4], 300, VINGT),
    "recopie k8": lambda: essais(recopier, [8], 300, VINGT),
    "recopie k8 long": lambda: essais(recopier, [8], 2400, VINGT),
    "recopie k8 peu a peu": lambda: essais(recopier, PEU_A_PEU, 300, VINGT),
    "pinn k8 long": lambda: essais(lambda k: probleme(k, 100), [8], 2400, GRAINES),
    "pinn k8 peu a peu": lambda: essais(lambda k: probleme(k, 100), PEU_A_PEU, 300, GRAINES),
}


def ecrire(poids, releve):
    lignes = ",\n".join(f'  "{n}": {json.dumps(v)}' for n, v in poids.items())
    autres = ",\n".join(f'  "{n}": {json.dumps(v)}' for n, v in releve.items())
    FICHIER.write_text(f'{{"poids": {{\n{lignes}\n}},\n"releve": {{\n{autres}\n}}}}\n', encoding="utf8", newline="\n")


def temps(passages=5):
    """Temps pour atteindre la même erreur, plusieurs passages. La solution exacte sert à arrêter le réseau : une faveur."""
    for passage in range(passages):
        for k, cible, w, n, serre in DUEL:
            N, t = plus_petite(k, cible), []
            for _ in range(500):
                t0 = time.perf_counter()
                solveur(k, N, N)
                t.append(time.perf_counter() - t0)
            ec, durees, tours = probleme(k, w, n, serre), [], []
            for g in DEPARTS_DUEL:
                passe = [0.0]

                def stop(th):
                    t1 = time.perf_counter()
                    fini = erreur(valeur(th, G), k)[0] < cible
                    passe[0] += time.perf_counter() - t1
                    return fini

                t0 = time.perf_counter()
                tours.append(levenberg(ec, hasard(30, g), 600, stop)[2])
                durees.append(1e3 * (time.perf_counter() - t0 - passe[0]))
            s, r = 1e3 * np.median(t), np.median(durees)
            print(json.dumps(dict(passage=passage, k=k, N=N, solveur=round(s, 2), solveur_min=round(1e3 * min(t), 2), reseau=round(r), rapport=round(r / s), etendue=[round(min(durees)), round(max(durees))], tours=tours)), flush=True)
        t0 = time.perf_counter()
        [par_solveur(releves(g)) for g in range(30)]
        t1 = time.perf_counter()
        [par_reseau(releves(g), 2026 + g, 1) for g in range(30)]
        t2 = time.perf_counter()
        levenberg(probleme(4, 100), hasard(30, 2026))
        t3 = time.perf_counter()
        levenberg(probleme(4, 100), hasard(60, 2026))
        print(json.dumps(dict(inverse=[round((t1 - t0) / 30 * 1e3), round((t2 - t1) / 30 * 1e3)], neurones_30_60=[round(t3 - t2, 1), round(time.perf_counter() - t3, 1)])), flush=True)


def reference():
    garde = json.loads(FICHIER.read_text(encoding="utf8"))
    poids, releve = {n: np.array(v) for n, v in garde["poids"].items()}, garde["releve"]
    reseaux = {}
    for nom, th in poids.items():
        k = int(nom[1])
        w = float(nom.split(" w")[1]) if " w" in nom else 1 if " n" in nom else 100
        reseaux[nom] = fiche(th, k, w, *((4, 1) if " n4" in nom else (20, 1) if "regulier" in nom else (20, 2)))
    plage = lambda l: [min(l), max(l)]
    mediane = lambda l: R(np.median(l), 2)

    def compte(E):
        """Échecs, et intervalle à 95 % (Clopper-Pearson) de la vraie part, en %."""
        n, e = len(E), sum(v > 5 for v in E)
        bas, haut = beta.ppf(0.025, e, n - e + 1) if e else 0, beta.ppf(0.975, e + 1, n - e) if e < n else 1
        return dict(departs=n, echecs=e, part=[round(100 * float(bas)), round(100 * float(haut))])

    series = {n: {c: plage(l) for c, l in v.items()} | dict(medianes={c: mediane(l) for c, l in v.items()}) | compte(v["E"]) for n, v in releve.items() if isinstance(v, dict) and "E" in v}
    essais_k = {n: dict(E=plage(v), mediane=mediane(v)) | compte(v) for n, v in releve.items() if n in COMPLEMENTS and isinstance(v, list)}
    duel = {}
    for k, cible, w, n, _ in DUEL:
        N, tours = plus_petite(k, cible), [t or 600 for t in releve["duel"][str(k)]]
        s, r = operations(k, cible, n, np.median(tours))
        duel[str(k)] = dict(cible=cible, w=w, points=n * n, N=N, E=R(erreur_solveur(k, N)), tours=round(float(np.median(tours))), atteints=sum(t is not None for t in releve["duel"][str(k)]), operations=[s, r])
    a = np.array([par_solveur(releves(g)) for g in range(30)])
    ecart = lambda v: R(rms(np.asarray(v) - A), 2)
    inverse = dict(solveur=ecart(a), reseau={wd: ecart(v) for wd, v in releve["inverse"].items()}, premier=[round(float(a[0]), 3), round(releve["inverse"]["1"][0], 3)], releves=releves(0).tolist())
    # Contrôle des formules : dérivée seconde et jacobiennes, contre des différences centrées
    th, X = hasard(5, 1), np.random.default_rng(2).uniform(0.1, 0.9, (50, 2))
    d2 = lambda h: (valeur(th, X + [h, 0]) - 2 * valeur(th, X) + valeur(th, X - [h, 0])) / h**2
    d1 = lambda h: (valeur(th, X + [0, h]) - valeur(th, X - [0, h])) / (2 * h)
    ordre = [abs(d1(h) - A * d2(h) - residu(th, X)).max() for h in (0.02, 0.01)]
    dire = np.random.default_rng(3).normal(size=len(th))
    pentes = []
    for ec in (probleme(2, 1, 6), exacts(2, 6)):
        J = ec(th, True)[1] @ dire
        pentes += [bool(abs((ec(th + 1e-4 * dire) - ec(th - 1e-4 * dire)) / 2e-4 - J).max() < 1e-4 * abs(J).max())]
    print(json.dumps(dict(
        a=A, chute=R(np.exp(-A * np.pi**2), 3), reseaux=reseaux, series=series,
        methodes={n: plage(v) for n, v in releve["methodes"].items()},
        duel=duel, essais=essais_k, spectre=releve["spectre"], vallee=releve["vallee"],
        mieux_a_60=sum(a < b for a, b in zip(releve["k8 m60"]["E"], releve["k8 w100"]["E"])),
        solveur40={str(k): R(erreur_solveur(k, 40)) for k in K},
        inverse=inverse, controle=dict(rapport=round(ordre[0] / ordre[1], 1), pentes=pentes),
        exact=[[R(exact(x, t, k), 6) for x, t in ((0.3, 0.1), (0.45, 0.2))] for k in K],
    ), indent=1, ensure_ascii=False))


if __name__ == "__main__":
    entrainer() if "--entrainer" in sys.argv else temps() if "--temps" in sys.argv else reference()
