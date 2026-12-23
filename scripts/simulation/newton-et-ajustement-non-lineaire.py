"""Valeurs de référence de la leçon « Newton, quasi-Newton et ajustement non linéaire ».

Écrites dans src/lib/simulateurs/references/newton-et-ajustement-non-lineaire.json par :
node scripts/verifier-code.mjs --ecrire newton-et-ajustement-non-lineaire
Mesures fabriquées : six relevés inventés, cent relevés de refroidissement, 41 relevés de chauffage
(écart type 0,2 °C ; graine 2026 pour les cent, [2026, 2] pour les 41, fixée d’avance : les deux séries sont indépendantes).
Vraie pièce : G = 40 W/K, C = 1,44 MJ/K, 5 °C dehors. Temps en heures.
"""
import json
import warnings

import numpy as np
from scipy.optimize import curve_fit, least_squares
from scipy.stats import t as student

warnings.simplefilter("ignore")
A = lambda v, n=4: [round(float(x), n) + 0.0 for x in np.ravel(v)]
R = lambda v, n=4: round(float(v), n) + 0.0

# --- Six relevés, une inconnue tau : T = 5 + 15 e^(-t/tau)
t6 = np.arange(6.0)
y6 = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])
m = lambda x: 5 + 15 * np.exp(-t6 / x)
m1 = lambda x: 15 * t6 / x**2 * np.exp(-t6 / x)
m2 = lambda x: 15 * np.exp(-t6 / x) * (t6**2 / x**4 - 2 * t6 / x**3)
S = lambda x: float(np.sum((y6 - m(x)) ** 2))
S1 = lambda x: float(-2 * m1(x) @ (y6 - m(x)))
GN = lambda x: float(2 * m1(x) @ m1(x))
S2 = lambda x: float(GN(x) - 2 * (y6 - m(x)) @ m2(x))


def suivre(methode, x, plafond=12):
    """Newton (0), Gauss-Newton (1), Levenberg-Marquardt (2) : essais [tau, S, gardé]."""
    l, lam, garde = [], 1.0, x
    for _ in range(plafond):
        d = -S1(garde) / (S2(garde) if methode == 0 else GN(garde) * (1 + (lam if methode == 2 else 0)))
        x = garde + d
        ok = methode < 2 or (x > 0 and S(x) < S(garde))
        l.append([R(x, 3), R(S(x), 3), ok])
        if not ok:
            lam *= 10
            continue
        lam, garde = lam / 10, x
        if x <= 0 or abs(d) < 0.01:
            break
    return l


simulateur = [dict(m=k, d=x, essais=suivre(k, x)) for k in (0, 1, 2) for x in (2, 5, 20, 30)]
tau6 = least_squares(lambda q: y6 - m(q[0]), [5.0], xtol=1e-12, ftol=1e-12, gtol=1e-12).x[0]
grille = np.arange(50, 201) / 10
zero = (16.0, 17.0)
for _ in range(60):
    c = sum(zero) / 2
    zero = (c, zero[1]) if S2(c) > 0 else (zero[0], c)


def marges(J, r, sigma=None):
    n, p = J.shape
    s = np.sqrt(r @ r / (n - p))
    V = (sigma or s) ** 2 * np.linalg.inv(J.T @ J)
    e = np.sqrt(np.diag(V))
    return s, e, student.ppf(0.975, n - p) * e, V / np.outer(e, e)


def ajuster(f, y, q0, ech=1.0):
    q = least_squares(lambda u: y - f(u * ech), np.asarray(q0) / ech, jac="3-point", xtol=1e-12, ftol=1e-12, gtol=1e-12)
    s, e, u, c = marges(q.jac / ech, q.fun)
    return q.x * ech, s, e, u, c, q.fun


signes = lambda r: int(np.sum(np.diff(np.sign(r)) != 0))
newton8 = [8.0]
for _ in range(4):
    newton8.append(newton8[-1] - S1(newton8[-1]) / S2(newton8[-1]))
u6 = ajuster(lambda q: m(q[0]), y6, [5.0])
b6 = ajuster(lambda q: 5 + q[0] * np.exp(-t6 / q[1]), y6, [15, 5.0])
# 2 000 séries de six relevés, vrai tau de 10 h : l’intervalle à 95 % contient-il 10 h ?
hasard, contient = np.random.default_rng([2026, 4]), 0
for _ in range(2000):
    y = 5 + 15 * np.exp(-t6 / 10) + hasard.normal(0, 0.2, 6)
    z = least_squares(lambda q: y - m(q[0]), [10.0], jac=lambda q: -m1(q[0])[:, None])
    contient += abs(z.x[0] - 10) <= marges(z.jac, z.fun)[2][0]
six = dict(
    couverture=R(contient / 2000, 3),
    tau=R(tau6), S=R(S(tau6)), grille=R(grille[np.argmin([S(x) for x in grille])], 1), essais=len(grille), bascule=R(zero[0], 2),
    pentes=[[x, R(S(x), 3), R(S1(x), 3), R(S2(x), 3), R(GN(x), 3)] for x in (5, 8, 9, 11, 12, 20, 25, 30)],
    au_minimum=[R(S2(tau6)), R(GN(tau6)), R(1 - S2(tau6) / GN(tau6), 4)],
    newton8=A(newton8), erreurs8=[float(f"{abs(x - tau6):.2g}") for x in newton8],
    s=R(u6[1]), type=R(u6[2][0]), marge=R(u6[3][0]), somme=R(GN(tau6) / 2),
    dehors=[[a, R(ajuster(lambda q: a + (20 - a) * np.exp(-t6 / q[0]), y6, [5.0])[0][0], 2)] for a in (4, 5, 6)],
    libre=dict(b=R(b6[0][0], 3), tau=R(b6[0][1], 3), marges=A(b6[3], 2), S=R(b6[5] @ b6[5])),
)

# --- Le bac de « Descendre une pente » : f = 100xy + 200/x + 400/y
f = lambda p: 100 * p[0] * p[1] + 200 / p[0] + 400 / p[1] if min(p) > 0 else np.inf
g = lambda p: np.array([100 * p[1] - 200 / p[0] ** 2, 100 * p[0] - 400 / p[1] ** 2])
H = lambda p: np.array([[400 / p[0] ** 3, 100], [100, 800 / p[1] ** 3]])


def armijo(p, d, a):
    n = 0  # coûts calculés : un point hors du domaine n’en demande aucun
    while True:
        n += min(p + a * d) > 0
        if f(p + a * d) <= f(p) + 0.1 * a * (g(p) @ d):
            return p + a * d, int(n)
        a /= 2


def bac(methode, p, tol=0.1):
    """Tours, coûts calculés (départ compris), gradients calculés."""
    p, W, n, chemin, mus = np.array(p, float), np.eye(2) / 100, 1, [], []
    while np.linalg.norm(g(p)) > tol and len(chemin) < 1000:
        if methode == "newton":
            mu = 0
            while np.linalg.eigvalsh(H(p) + mu * np.eye(2))[0] <= 0:
                mu = max(10, 2 * mu)
            mus.append(mu)
            d, a = -np.linalg.solve(H(p) + mu * np.eye(2), g(p)), 1
        else:
            d, a = (-g(p), 0.02) if methode == "descente" else (-W @ g(p), 1)
        q, k = armijo(p, d, a)
        s, z = q - p, g(q) - g(p)
        if s @ z > 0:
            V = np.eye(2) - np.outer(s, z) / (s @ z)
            W = V @ W @ V.T + np.outer(s, s) / (s @ z)
        p, n = q, n + k
        chemin.append(A(p, 3))
    return dict(tours=len(chemin), couts=n, gradients=len(chemin) + 1, chemin=chemin[:8], mu=mus)


def pur(p, echelle=1.0, n=3):
    D, l = np.diag([1, echelle]), []
    u = np.array(p) / [1, echelle]
    for _ in range(n):
        q = D @ u
        u = u - np.linalg.solve(D @ H(q) @ D, D @ g(q))
        l.append(A(D @ u))
    return l


p, d = np.array([1.2, 2.4]), None
q = p - np.linalg.solve(H(p), g(p))
cuve = dict(
    pur=pur([1.2, 2.4]), pur_cm=pur([1.2, 2.4], 0.01), indefinie=dict(H=A(H((2, 2))), propres=A(np.linalg.eigvalsh(H((2, 2))), 1), vers=pur([2, 2], n=1)[0]),
    secante=dict(d=A(q - p), dg=A(g(q) - g(p), 2), Hd=A(H(p) @ (q - p), 2)),
    compare=[dict(depart=x, tol=tol, **{k: {a: b for a, b in bac(k, x, tol).items() if a != "chemin" or (x == [2, 2] and tol == 0.1)} for k in ("descente", "newton", "bfgs")}) for tol in (0.1, 1e-3) for x in ([2, 2], [3, 3], [0.5, 3])],
)

# --- Cent relevés de refroidissement, ceux de « Moindres carrés et QR »
t100 = np.arange(100) / 10
y100 = np.round(5 + 15 * np.exp(-t100 / 10) + np.random.default_rng(2026).normal(0, 0.2, 100), 1)
trois = ajuster(lambda q: q[0] + q[1] * np.exp(-t100 / q[2]), y100, [5, 10, 5.0])
cent = dict(y=A(y100, 1), trois=dict(q=A(trois[0], 3), type=A(trois[2], 3), marge=A(trois[3], 3), corr=A(trois[4], 3), s=R(trois[1], 3)), dehors=[])
for a in (5, 6, 8):
    z = ajuster(lambda q: a + (20 - a) * np.exp(-t100 / q[0]), y100, [5.0])
    cent["dehors"].append(dict(a=a, tau=R(z[0][0], 2), marge=R(z[3][0], 2), s=R(z[1], 3), signes=signes(z[5]), blocs=A(z[5].reshape(10, 10).mean(1), 2), residus=A(z[5], 3)))

# --- Chauffage connu, 600 W dès t = 0 : inconnues G (W/K) et C (J/K)
t41 = np.arange(41) / 2
y41 = np.round(20 - 15 * np.exp(-t41 / 10) + np.random.default_rng([2026, 2]).normal(0, 0.2, 41), 1)


def chauffe(q, t=t41):
    G, C = q
    e = np.exp(-3600 * G * t / C)
    return 5 + 600 / G * (1 - e), np.column_stack([-600 / G**2 * (1 - e) + 600 / G * e * 3600 * t / C, -600 / G * e * 3600 * G * t / C**2])


def levenberg(q, par_colonne, plafond):
    """Frein par colonne (Marquardt) ou lambda I ; rend les essais [lambda, G, C, S, gardé]."""
    q, lam, l = np.array(q, float), 1.0, []
    for _ in range(plafond):
        T, J = chauffe(q)
        r, D = y41 - T, np.linalg.norm(J, axis=0) if par_colonne else np.ones(2)
        d = np.linalg.solve(J.T @ J + lam * np.diag(D**2), J.T @ r)
        neuf = q + d
        s2 = np.sum((y41 - chauffe(neuf)[0]) ** 2) if min(neuf) > 0 else np.inf
        ok = bool(s2 < r @ r)
        l.append([lam, R(neuf[0], 1), R(neuf[1] / 1e6, 3), None if np.isinf(s2) else R(s2, 2), ok])
        if ok:
            q, lam = neuf, lam / 10
            if np.all(np.abs(d) < 1e-3 * q):
                break
        else:
            lam *= 10
    return l, q


z = ajuster(lambda q: chauffe(q)[0], y41, [100, 1e6], np.array([40, 1e6]))
G, C = z[0]
V = np.outer(z[2], z[2]) * z[4]
c = np.array([-C / G**2, 1 / G]) / 3600
bon, brut = levenberg([100, 5e6], True, 40), levenberg([100, 5e6], False, 40)
court = t41 <= 5
J5 = chauffe((40, 1.44e6))[1]
plein = lambda k: A(np.sqrt(np.diag(0.04 * np.linalg.inv(J5[k].T @ J5[k]))) * [1, 1e-6], 3)
zc = ajuster(lambda q: chauffe(q, t41[court])[0], y41[court], [100, 1e6], np.array([40, 1e6]))
absolu = np.sqrt(np.diag(curve_fit(lambda t, a, b: chauffe((a, b * 1e6), t)[0], t41, y41, p0=[100, 1], sigma=np.full(41, 0.2), absolute_sigma=True)[1]))
sans = curve_fit(lambda t, a, b: chauffe((a, b), t)[0], t41, y41)
Jr = lambda G, C: np.column_stack([-15 * np.exp(-3600 * G * t6 / C) * 3600 * t6 / C, 15 * np.exp(-3600 * G * t6 / C) * 3600 * G * t6 / C**2])
JR = Jr(40, 1.44e6)
JR = JR / np.linalg.norm(JR, axis=0)
Jn = J5 / np.linalg.norm(J5, axis=0)
rng, dedans = np.random.default_rng([2026, 3]), np.zeros(2)
for _ in range(1000):
    Y = 20 - 15 * np.exp(-t41 / 10) + rng.normal(0, 0.2, 41)
    k = least_squares(lambda u: Y - chauffe(u * [40, 1e6])[0], [1, 1.44], jac=lambda u: -chauffe(u * [40, 1e6])[1] * [40, 1e6])
    dedans += np.abs(k.x - [1, 1.44]) <= marges(k.jac, k.fun)[2]
chauffage = dict(
    y=A(y41, 1), G=R(G, 2), C=R(C / 1e6, 4), s=R(z[1], 3), type=[R(z[2][0], 3), R(z[2][1] / 1e6, 4)], marge=[R(z[3][0], 2), R(z[3][1] / 1e6, 3)], corr=R(z[4][0, 1], 3), signes=signes(z[5]),
    tau=R(C / G / 3600, 2), tau_type=R(np.sqrt(c @ V @ c), 3), tau_sans_corr=R(np.sqrt(np.sum((c * z[2]) ** 2)), 3),
    par_colonne=bon[0], fin=[R(bon[1][0], 1), R(bon[1][1] / 1e6, 3)], brut=[len(brut[0]), sum(k[4] for k in brut[0]), R(brut[1][1] / 1e6, 3), R(brut[1][0], 3)],
    essai200=levenberg([200, 1e6], True, 20)[0], cinq_heures=dict(G=R(zc[0][0], 1), marge=R(zc[3][0], 0), C=R(zc[0][1] / 1e6, 2), marge_C=R(zc[3][1] / 1e6, 2)), prevu_5=plein(court), prevu_20=plein(t41 <= 20),
    absolu=A(absolu, 3), sans_depart=A(sans[0], 2), sans_depart_infini=bool(np.all(np.isinf(sans[1]))),
    puissance=[[P, R(G * P / 600, 1), R(C / 1e6 * P / 600, 2)] for P in (540, 660)], angle_refroidissement=R(abs(JR[:, 0] @ JR[:, 1]), 6), angle_chauffage=R(abs(Jn[:, 0] @ Jn[:, 1]), 3),
    couverture_correcte=bool(np.all(np.abs(dedans / 1000 - 0.95) < 0.02)),
)
print(json.dumps(dict(simulateur=simulateur, six=six, bac=cuve, cent=cent, chauffage=chauffage), indent=1))
