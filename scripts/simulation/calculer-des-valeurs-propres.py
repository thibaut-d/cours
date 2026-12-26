"""Valeurs de référence de la leçon « Calculer des valeurs propres ».

Écrites dans src/lib/simulateurs/references/calculer-des-valeurs-propres.json par :
node scripts/verifier-code.mjs --ecrire calculer-des-valeurs-propres
Autres chemins que ceux du site et des programmes :
- simulateur : angle après k tours donné par la formule des doses, sans multiplier par A ;
- toile : valeurs propres exactes de A (sinus), comparées à eigsh ;
- polynôme : racines calculées avec 50 chiffres (méthode de Durand-Kerner, module decimal).
Les comptes sensibles aux arrondis ne sont gardés que sous forme de conclusion (vrai ou faux) ou très arrondis.
"""
import json
import os
from decimal import Decimal, getcontext
from math import atan2, ceil, cos, degrees, hypot, log, pi, sin, sqrt

os.environ["OPENBLAS_NUM_THREADS"] = "1"  # poste chargé : un seul fil va plus vite ici
import numpy as np
from scipy import sparse
from scipy.sparse.linalg import LinearOperator, eigsh, splu

N = np.linalg.norm


def ligne(n):
    return sparse.diags_array([-1.0, 2.0, -1.0], offsets=[-1, 0, 1], shape=(n, n))


def toile(a, b):
    return sparse.csc_array(sparse.kronsum(ligne(a), ligne(b)))


def exactes(a, b):
    p, q = (2 - 2 * np.cos(np.arange(1, n + 1) * pi / (n + 1)) for n in (a, b))
    return np.sort((p[:, None] + q[None, :]).ravel())


# --- Simulateur : départ (1 ; 0 ; 0) = v1/3 + 2 v2/3 + 2 v3/3, valeurs propres 10, l2 et 1.
def angle(l2, k):
    return degrees(atan2(hypot(2 * (l2 / 10) ** k, 2 * 0.1**k), 1))


def tours(l2):
    k = 0
    while angle(l2, k) >= 1e-4:
        k += 1
    return k


simulateur = [{"l2": l2, "tours": tours(l2), "angle_10": round(angle(l2, 10), 3)} for l2 in (5, 9, 9.9)]


# --- Polynôme de racines 1 à 20, dont le coefficient −210 devient −210,0000001.
def racines(ecart):
    getcontext().prec = 50
    c = [1]
    for r in range(1, 21):
        c = [a - r * b for a, b in zip(c + [0], [0] + c)]
    c = [Decimal(x) for x in c]
    c[1] += Decimal(ecart)
    z = [(Decimal(repr(10 + 12 * cos(2 * pi * k / 20 + 0.3))), Decimal(repr(12 * sin(2 * pi * k / 20 + 0.3)))) for k in range(20)]
    for _ in range(100):
        pire = 0
        for i, (x, y) in enumerate(z):
            p, q = (Decimal(1), Decimal(0)), (Decimal(1), Decimal(0))
            for a in c[1:]:
                p = (p[0] * x - p[1] * y + a, p[0] * y + p[1] * x)
            for j, (u, v) in enumerate(z):
                if j != i:
                    q = (q[0] * (x - u) - q[1] * (y - v), q[0] * (y - v) + q[1] * (x - u))
            m = q[0] ** 2 + q[1] ** 2
            d = ((p[0] * q[0] + p[1] * q[1]) / m, (p[1] * q[0] - p[0] * q[1]) / m)
            z[i] = (x - d[0], y - d[1])
            pire = max(pire, abs(d[0]) + abs(d[1]))
        if pire < Decimal("1e-20"):
            break
    return sorted((float(x), float(y)) for x, y in z)


avant, apres = racines("0"), racines("-1e-7")
wilkinson = racines("-1.1920928955078125e-7")  # 2⁻²³, le changement de Wilkinson
polynome = {
    "exact": max(abs(x - k - 1) + abs(y) for k, (x, y) in enumerate(avant)) < 1e-12,
    "complexes": sum(abs(y) > 1e-6 for _, y in apres),
    "wilkinson": [sum(abs(y) > 1e-6 for _, y in wilkinson)] + [[round(x, 2), round(y, 2)] for x, y in wilkinson if 16 < x < 17 and y > 0][0],
    "racines": [[round(x, 2), round(y, 2) + 0.0] for x, y in apres],
}

# --- Quotient de Rayleigh : K symétrique, S non symétrique, x écarté de t par rapport au vecteur propre.
K, S = np.array([[2.0, -1], [-1, 2]]), np.array([[3.0, 1], [0, 2]])


def quotient(A, x):
    return x @ (A @ x) / (x @ x)


puissances, x = [], np.array([1.0, 0])
for _ in range(4):
    puissances.append([round(v, 4) for v in (x[0], x[1], quotient(K, x))])
    x = K @ x
rayleigh = [
    [t, round(3 - quotient(K, np.array([1 + t, -1 + t])), 9), round(quotient(S, np.array([1, t])) - 3, 7)] for t in (0.1, 0.01, 0.001)
]

# --- Toile de 400 × 250 points.
A, e = toile(400, 250), exactes(400, 250)
u = splu(A)  # réglages par défaut, comme eigsh(sigma=0) dans 04-toile.py
compte = [0]


def resoudre(facteurs):
    def f(v):
        compte[0] += 1
        return facteurs.solve(v)

    return f


hasard = np.random.default_rng(2026)
lam, U = eigsh(A, k=3, sigma=0, OPinv=LinearOperator(A.shape, matvec=resoudre(u), dtype=float), v0=hasard.normal(size=100_000))
hertz = lambda l: float(np.sqrt(2e7 * l) / (2 * pi))
milieu = sorted((sqrt(2000) / 2 * hypot(m / 4.01, n / 2.51), m, n) for m in range(1, 6) for n in range(1, 6))[:4]
grande = {
    "nz": int(A.nnz),
    "lambda": [round(float(v) * 1e4, 3) for v in e[:4]],
    "calcul_juste": bool(np.all(abs(lam / e[:3] - 1) < 1e-10)),
    "residus_petits": bool(N(A @ U - U * lam, axis=0).max() < 1e-12),
    "moins_de_45_resolutions": compte[0] < 45,
    "hertz_grille": [round(hertz(v), 4) for v in e[:4]],
    "hertz_toile": [round(f, 4) for f, _, _ in milieu],
    "modes": [[m, n] for _, m, n in milieu],
    "ecart_mHz": [round(1000 * (f - hertz(v)), 2) for v, (f, _, _) in zip(e, milieu)],
    "plus_grande": round(float(e[-1]), 6),
    "tours_par_10_en_haut": round(log(10) / log(e[-1] / e[-2]), -3),
    "rapport_inverse": round(float(e[0] / e[1]), 3),
    "rapport_decale": round(float((2.2e-4 - e[0]) / (e[1] - 2.2e-4)), 4),
    "nombres_L_et_U_en_millions": round((u.L.nnz + u.U.nnz) / 1e6, 1),
}

# --- Presque singulier : décalage à 10⁻¹⁵ près d’une valeur propre, matrice changée au dernier chiffre.
V = np.array([[1, 2, 2], [2, 1, -2], [2, -2, 1]]) / 3
M3 = (V * [10, 9, 1]) @ V.T
tailles, angles = [], []
for g in range(40):
    y = np.linalg.solve(M3 * (1 + 2.2e-16 * np.random.default_rng(g).integers(-4, 5, (3, 3))) - (10 + 5e-15) * np.eye(3), [1.0, 0, 0])
    tailles.append(N(y))
    angles.append(N(y / N(y) * np.sign(y[0]) - V[:, 0]))
singulier = {"tailles_differentes": bool(max(tailles) > 2 * min(tailles)), "au_moins_1e13": bool(min(tailles) > 1e13), "direction_juste": bool(max(angles) < 1e-13)}

# --- Conditionnement : J a 0 sur la diagonale et 1 juste au-dessus.
J = np.diag(np.ones(9), 1)
x = 0.1 ** np.arange(10)
residu = N(J @ x - 0.1 * x) / N(x)
J[9, 0] = 1e-10
sensible = {"tailles": round(float(np.abs(np.linalg.eigvals(J)).min()), 6), "residu_e10": round(residu * 1e10, 2)}
sym = np.diag(np.arange(1.0, 11))
sym[9, 0] = sym[0, 9] = 1e-10
sensible["symetrique_sous_1e10"] = bool(abs(np.linalg.eigvalsh(sym) - np.arange(1, 11)).max() <= 1.0001e-10)

# --- Lanczos : petite toile de 40 × 25 points, valeurs exactes connues.
B, f = toile(40, 25), exactes(40, 25)


def lanczos(x, m, plein):
    Q, a, b = np.zeros((m + 1, len(x))), np.zeros(m), np.zeros(m)
    Q[0] = x / N(x)
    for k in range(m):
        w = B @ Q[k]
        a[k] = w @ Q[k]
        w -= a[k] * Q[k] + (b[k - 1] * Q[k - 1] if k else 0)
        for _ in range(2 * plein):
            w -= Q[: k + 1].T @ (Q[: k + 1] @ w)
        b[k] = N(w)
        Q[k + 1] = w / b[k]
    return Q[:m], a, b


def ritz(a, b, k):
    return np.linalg.eigvalsh(np.diag(a[:k]) + np.diag(b[: k - 1], 1) + np.diag(b[: k - 1], -1))


def puissance(x, k):
    x = x / N(x)
    for _ in range(k - 1):
        x = B @ x
        x /= N(x)
    return x @ (B @ x)


essais = []
for g in range(20):
    x = np.random.default_rng(g).normal(size=1000)
    _, a, b = lanczos(x, 100, True)
    t, t100 = ritz(a, b, 50), ritz(a, b, 100)
    centre = np.median(abs(t100[:, None] - f).min(axis=1))
    essais.append([f[-1] - puissance(x, 50), f[-1] - t[-1], max(t100[0] - f[0], f[-1] - t100[-1]), centre])
essais = np.array(essais)
x = np.random.default_rng(2026).normal(size=1000)
(Q, a, b), (Qp, ap, bp) = lanczos(x, 400, False), lanczos(x, 400, True)
defaut = lambda Q: abs(Q @ Q.T - np.eye(len(Q))).max()
copies = lambda a, b: int((abs(ritz(a, b, 400) - f[-1]) < 1e-8).sum())


def produits(a, b, inverse):
    M, compte[0] = toile(a, b), 0
    v0 = np.random.default_rng(2026).normal(size=a * b)
    if inverse:
        op = LinearOperator(M.shape, matvec=resoudre(splu(M)), dtype=float)
        eigsh(M, k=3, sigma=0, OPinv=op, v0=v0, tol=1e-10)
    else:
        def mv(v):
            compte[0] += 1
            return M @ v

        eigsh(LinearOperator(M.shape, matvec=mv, dtype=float), k=3, which="SA", v0=v0, tol=1e-10)
    return compte[0]


bruts = {n: [produits(*n, False), produits(*n, True)] for n in ((40, 25), (80, 50))}
krylov = {
    "puissance_50": [float(f"{v:.1e}") for v in np.quantile(essais[:, 0], [0, 0.5, 1], method="nearest")],
    "lanczos_50": [float(f"{v:.0e}") for v in np.quantile(essais[:, 1], [0, 0.5, 1], method="nearest")],
    "bords_100_sous_1e6": int((essais[:, 2] < 1e-6).sum()),
    "centre_100_plus_de_1e3": bool(essais[:, 3].min() > 1e-3),
    "defaut_simple_plus_de_0.1": bool(defaut(Q) > 0.1),
    "defaut_complet_sous_1e13": bool(defaut(Qp) < 1e-13),
    "plusieurs_copies": copies(a, b) >= 2,
    "une_seule_si_complet": copies(ap, bp) == 1,
    "produits_centaines": [round(bruts[n][0] / 100) for n in bruts],
    "resolutions_sous_45": all(bruts[n][1] < 45 for n in bruts),
}

# --- Valeur double : toile carrée de 60 × 60 points, dont les modes 2 et 3 ont la même fréquence.
C, c = toile(60, 60), exactes(60, 60)
inverse = LinearOperator(C.shape, matvec=splu(C).solve, dtype=float)


def trois(graine, tol):
    v0 = np.random.default_rng(graine).normal(size=3600)
    return np.sort(eigsh(C, k=3, sigma=0, OPinv=inverse, v0=v0, tol=tol, return_eigenvectors=False))


def compter(M, s):
    """Nombre de valeurs propres sous s : pivots négatifs, valable si lignes et colonnes gardent le même ordre."""
    f = splu(sparse.csc_array(M - s * sparse.eye_array(M.shape[0])), permc_spec="MMD_AT_PLUS_A", diag_pivot_thresh=0, options={"SymmetricMode": True})
    return int((f.U.diagonal() < 0).sum()) if np.array_equal(f.perm_r, f.perm_c) else -1


juste = lambda l: abs(l / c[:3] - 1).max() < 1e-6
# La part d’oublis dépend des derniers arrondis, donc du processeur : 13 à 38 départs sur 120 en imitant cinq types
# (OPENBLAS_CORETYPE = Nehalem, Sandybridge, Haswell, Zen, SkylakeX). Seul un seuil large est donc écrit.
relaches = [trois(g, 1e-10) for g in range(120)]
fautifs = [g for g in range(120) if not juste(relaches[g])]
sous = [(l < 0.999 * l[-1]).sum() == compter(C, 0.999 * l[-1]) for l in relaches]
double = {
    "exact": [round(float(v), 5) for v in c[:4]],
    "manquee_souvent": 5 <= len(fautifs) <= 60,
    "rend_la_suivante": all(abs(relaches[g] / c[[0, 1, 3]] - 1).max() < 1e-6 for g in fautifs),
    "tol0_jamais_manquee": all(juste(trois(1000 + g, 0)) for g in range(40)),
    "compter_voit_tout": [sous[g] for g in range(120)] == [g not in fautifs for g in range(120)],
    "compter_juste": all(compter(M, s) == (v < s).sum() for M, v in ((C, c), (B, f)) for s in np.random.default_rng(5).uniform(0, 8, 15)),
}

# --- SVD aléatoire du tableau de la salle.
x, y = np.meshgrid(np.arange(40), np.arange(25))
t = np.arange(240) / 10
lieux = [np.exp(-x / 15), np.exp(-(((y - 2) / 5) ** 2)), np.exp(-((x - 39) ** 2 + (y - 12) ** 2) / 30), np.exp(-((x - 20) ** 2 + (y - 15) ** 2) / 4)]
heures = [3 * ((t > 6) & (t < 18)), 2 * np.exp(-(((t - 13) / 2) ** 2)), -2 * np.isin(np.floor(t), [8, 12, 17]), 0.2 * (np.floor(t) % 2)]
A = 18 + sum(np.outer(h, c) for h, c in zip(heures, lieux))
A += np.random.default_rng(2026).normal(0, 0.2, A.shape)
A -= A.mean(axis=0)
G = A @ A.T  # 240 × 240 : assez précis pour les grandes valeurs singulières
sigma = np.sqrt(np.linalg.eigvalsh(G)[::-1][:239])
stats = {}
for l, q in ((13, 0), (13, 1), (3, 0), (3, 1)):
    norme, troisieme, perte, borne = [], [], [], []
    for g in range(20):
        rg = np.random.default_rng(g)
        Q = np.linalg.qr(A @ rg.normal(size=(1000, l)))[0]
        for _ in range(q):
            Q = np.linalg.qr(A @ np.linalg.qr(A.T @ Q)[0])[0]
        P = np.eye(240) - Q @ Q.T
        reste = P @ G @ P
        vraie = sqrt(np.linalg.eigvalsh(reste)[-1])
        norme.append(vraie)
        troisieme.append(np.linalg.svd(Q.T @ A, compute_uv=False)[2])
        perte.append(sqrt(max(np.trace(reste), 0) / A.size))
        borne.append(10 * sqrt(2 / pi) * float(N(P @ (A @ rg.normal(size=(1000, 3))), axis=0).max()))
    stats[f"{l},{q}"] = {
        "erreur": [round(float(v)) for v in np.quantile(norme, [0, 0.5, 1], method="nearest")],
        "sigma3": [round(float(v)) for v in np.quantile(troisieme, [0, 0.5, 1], method="nearest")],
        "perte": [round(float(v), 2) for v in np.quantile(perte, [0, 0.5, 1], method="nearest")],
        "borne": 100 * round(float(np.median(borne)) / 100),
        "borne_tient": bool(all(b >= v for b, v in zip(borne, norme))),
    }
salle = {"sigma": [round(float(v), 1) for v in sigma[:5]], "bruit": [round(float(v)) for v in (sigma[13], sigma[238])], "tirages": stats}

print(json.dumps({
    "simulateur": simulateur, "polynome": polynome, "puissances_K": puissances, "rayleigh": rayleigh, "toile": grande,
    "singulier": singulier, "sensible": sensible, "krylov": krylov, "double": double, "salle": salle,
}, indent=1))
