"""Référence de « Parcimonie et variation totale » : pesées, seuil doux, ISTA, variation totale, image à 256 mesures."""
import json
import os
import sys
from math import comb

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')  # plus rapide ici, surtout sur un poste chargé

import numpy as np
from scipy.optimize import linprog

GRAINE = [2026, 80]
sortie = {}


def ar(v, d=2):
    """Arrondi, liste ou nombre, sans « −0 »."""
    return [ar(w, d) for w in v] if np.ndim(v) else round(float(v), d) + 0.0


def rms(e, axe=None):
    return np.sqrt(np.mean(np.square(e), axis=axe))


def doux(v, s):
    return np.sign(v) * np.maximum(np.abs(v) - s, 0)


# --- 1. Peu de coefficients -------------------------------------------------------------------------------------
def haar_matrice(n):
    if n == 1:
        return np.ones((1, 1))
    h = haar_matrice(n // 2)
    return np.vstack([np.kron(h, [1, 1]), np.kron(np.eye(n // 2), [1, -1])]) / np.sqrt(2)


def cosinus(n):
    k, i = np.arange(n)[:, None], np.arange(n)
    M = np.sqrt(2 / n) * np.cos(np.pi * k * (i + 0.5) / n)
    M[0] /= np.sqrt(2)
    return M


def combien(c, part=0.99):
    e = np.sort(np.ravel(c) ** 2)[::-1]
    return int(np.sum(np.cumsum(e) < part * e.sum() * (1 - 1e-12)) + 1)


n = 32
image = np.full((n, n), 2.0)
image[5:20, 4:17] = 8
image[9:14, 8:13] = 5
image[14:27, 21:28] = 6
ligne = image[16]
H, C = haar_matrice(n), cosinus(n)
i = np.arange(n)
signaux = {
    'ligne': ligne,
    'onde': 5 + 3 * np.sin(2 * np.pi * (i + 3) / 32),
    'eclats': np.where(np.isin(i, [6, 17, 27]), [8.0] * n, 0.0),
}
sortie['bases'] = {k: [combien(v), combien(H @ v), combien(C @ v)] for k, v in signaux.items()}
c2 = H @ image @ H.T
sortie['image_haar'] = {
    'non_nuls': int(np.sum(np.abs(c2) > 1e-9)), 'pour99': combien(c2), 'cosinus99': combien(C @ image @ C.T), 'pixels99': combien(image),
}
ordre = np.argsort(-np.abs(c2), axis=None, kind='stable')
garde = {}
for s in (20, 60, 100):
    seuil = np.sort(np.abs(c2), axis=None)[::-1][s - 1]
    c = np.zeros(n * n)
    c[ordre[:s]] = c2.ravel()[ordre[:s]]
    x = H.T @ c.reshape(n, n) @ H
    jete = np.sum(c2 ** 2) - np.sum(c ** 2)
    garde[s] = {'erreur': ar(rms(x - image)), 'par_coefficients': ar(np.sqrt(jete / n ** 2))}
sortie['garder'] = garde
sortie['choix'] = [comb(8, 2), f'{comb(1024, 20):.1e}']
D1 = np.diff(np.eye(n), axis=0)
D2 = np.vstack([np.kron(np.eye(n), D1), np.kron(D1, np.eye(n))])
sortie['sauts'] = {'image': int(np.sum(np.abs(D2 @ image.ravel()) > 0)), 'sur': len(D2), 'ligne': int(np.sum(np.diff(ligne) != 0))}

# --- 2. Seuil doux : grille fine contre formule ------------------------------------------------------------------
z = np.linspace(-6, 6, 120001)
sortie['petit_probleme'] = [
    [y, g, ar(z[np.argmin((z - y) ** 2 / 2 + g * np.abs(z))]), ar(doux(np.array(y), g)), ar(z[np.argmin((z - y) ** 2 / 2 + g * z ** 2 / 2)])]
    for y, g in ((5, 2), (1.2, 2), (-3, 2), (3, 1))
]
# Vu comme un a priori de Laplace : le sommet est à zéro, la moyenne non.
p = np.exp(-(z - 1.2) ** 2 / 2 - 2 * np.abs(z))
sortie['laplace'] = {'sommet': ar(z[np.argmax(p)]), 'moyenne': ar(np.sum(p * z) / np.sum(p))}
# Une seule mesure, x1 + 2 x2 = 4 : plus petite norme 2, plus petite norme 1.
a = np.array([1.0, 2.0])
u = linprog([1, 1, 1, 1], A_eq=[[1, 2, -1, -2]], b_eq=[4], method='highs').x
sortie['losange'] = {'norme2': ar(a * 4 / 5), 'norme1': ar(u[:2] - u[2:])}

# --- 3. Pesées et ISTA --------------------------------------------------------------------------------------------
def ecart(A, y, x, g):
    r = y - A @ x
    nu = r * min(1, g / np.abs(A.T @ r).max())
    return r @ r / 2 + g * np.abs(x).sum(), (y @ y - (y - nu) @ (y - nu)) / 2


def ista(A, y, g, tol=0.001, tours=20000, fois=1.0):
    alpha = fois / np.linalg.eigvalsh(A.T @ A)[-1]
    x = np.zeros(A.shape[1])
    for k in range(1, tours + 1):
        x = doux(x + alpha * A.T @ (y - A @ x), alpha * g)
        haut, bas = ecart(A, y, x, g)
        if haut - bas <= tol:
            break
    return x, k, haut, bas


main = [[0.0, 0.0]]
A = np.array([[1.0, 2.0]])
for _ in range(60):
    x = np.array(main[-1])
    main.append(doux(x + 0.2 * A.T @ (np.array([4.0]) - A @ x), 0.2).tolist())
sortie['deux_inconnues'] = {
    'debut': ar(main[:4], 3), 'fin': ar(main[-1], 3), 'zero_au_tour': int(np.argmax([k > 0 and p[0] == 0 for k, p in enumerate(main)])),
    'haut_bas': ar(ecart(A, np.array([4.0]), np.array([0, 1.75]), 1), 3),
}
r = np.random.default_rng(GRAINE)
A = r.choice([-1, 1], (12, 24))
vrai = np.zeros(24)
vrai[[4, 16]] = 3, -2
y = np.round(A @ vrai + 0.1 * r.normal(size=12), 1)
L = np.linalg.eigvalsh(A.T @ A)[-1]
sortie['pesees'] = {'A': [''.join('+' if v > 0 else '-' for v in l) for l in A], 'y': y.tolist(), 'L': ar(L, 1), 'regle': ar(0.1 * np.sqrt(12 * 2 * np.log(24)))}
for g in (0.87, 1, 2, 4):
    x, k, haut, bas = ista(A, y, g)
    s = np.flatnonzero(np.abs(x) > 0.005)
    sortie['pesees'][f'g{g}'] = {
        'x': {int(j) + 1: ar(x[j]) for j in s}, 'haut': ar(haut), 'ecart_ok': bool(haut - bas <= 0.001),
        'reajuste': ar(np.linalg.lstsq(A[:, s], y)[0]),
        'pente_max': ar(np.abs(A.T @ (y - A @ x)).max()), 'marge': ar(0.1 * np.sqrt(np.diag(np.linalg.inv(A[:, s].T @ A[:, s]))), 3),
    }
p = np.linalg.pinv(A) @ y
sortie['pesees']['plus_petite'] = {'x5': ar(p[4]), 'x17': ar(p[16]), 'plus_grand_autre': ar(np.sort(np.abs(p))[-3]), 'sur_0_1': int(np.sum(np.abs(p) > 0.1))}
# « Ça ne bouge plus » avec un pas mille fois trop petit.
x, k, haut, bas = ista(A, y, 2, tours=1, fois=0.001)
sortie['pesees']['petit_pas'] = {'deplacement': ar(np.abs(x).max(), 4), 'haut': ar(haut, 1), 'ecart': ar(haut - bas, 1)}
grand = np.zeros(24)
for _ in range(60):
    grand = doux(grand + 2.5 / L * A.T @ (y - A @ grand), 2.5 / L * 2)
sortie['pesees']['grand_pas_explose'] = bool(np.abs(grand).max() > 1000)
# Entre 1/L et 2/L : le total ne remonte jamais.
x, suite = np.zeros(24), []
for _ in range(1000):
    x = doux(x + 1.9 / L * A.T @ (y - A @ x), 1.9 / L * 2)
    suite.append(ecart(A, y, x, 2)[0])
sortie['pesees']['pas_1_9'] = {'remonte': bool(np.any(np.diff(suite) > 1e-9)), 'tour_100': ar(suite[99])}
bons, e1, e2, manque, ajoute = 0, [], [], 0, 0
for _ in range(100):
    M = r.choice([-1, 1], (12, 24))
    x0 = np.zeros(24)
    ou = r.choice(24, 2, replace=False)
    x0[ou] = r.choice([-1, 1], 2) * r.uniform(1.5, 3, 2)
    b = M @ x0 + 0.1 * r.normal(size=12)
    x = ista(M, b, 2, 0.01)[0]
    s = np.flatnonzero(np.abs(x) > 0.1)
    bons += set(s) == set(ou)
    manque += not set(ou) <= set(s)
    ajoute += not set(s) <= set(ou)
    if set(ou) <= set(s):
        w = np.zeros(24)
        w[s] = np.linalg.lstsq(M[:, s], b)[0]
        e1 += np.abs(x[ou] - x0[ou]).tolist()
        e2 += np.abs(w[ou] - x0[ou]).tolist()
sortie['pesees']['essais'] = {'exactement': bons, 'manque': manque, 'ajoute': ajoute, 'erreur_lasso': ar(np.median(e1)), 'erreur_reajuste': ar(np.median(e2))}

# --- 4. Variation totale en une dimension -------------------------------------------------------------------------
def tv1d(y, g):
    """Minimum exact de ½ Σ (x − y)² + g Σ |x[i+1] − x[i]|, algorithme direct de Condat (2013)."""
    y = [float(v) for v in y]
    N = len(y)
    if not g:
        return np.array(y)
    x = [0.0] * N
    k = k0 = km = kp = 0
    bas, haut, ub, uh = y[0] - g, y[0] + g, g, -g
    while True:
        if k == N - 1:
            if ub < 0:
                x[k0:km + 1] = [bas] * (km + 1 - k0)
                k = k0 = km = km + 1
                bas, ub, uh = y[k], g, y[k] + g - haut
            elif uh > 0:
                x[k0:kp + 1] = [haut] * (kp + 1 - k0)
                k = k0 = kp = kp + 1
                haut, uh, ub = y[k], -g, y[k] - g - bas
            else:
                x[k0:] = [bas + ub / (k - k0 + 1)] * (N - k0)
                return np.array(x)
            continue
        a, b = ub + y[k + 1] - bas, uh + y[k + 1] - haut
        if a < -g:
            x[k0:km + 1] = [bas] * (km + 1 - k0)
            k = k0 = km = kp = km + 1
            bas, haut, ub, uh = y[k], y[k] + 2 * g, g, -g
        elif b > g:
            x[k0:kp + 1] = [haut] * (kp + 1 - k0)
            k = k0 = km = kp = kp + 1
            bas, haut, ub, uh = y[k] - 2 * g, y[k], g, -g
        else:
            k, ub, uh = k + 1, a, b
            if ub >= g:
                bas, ub, km = bas + (ub - g) / (k - k0 + 1), g, k
            if uh <= -g:
                haut, uh, kp = haut + (uh + g) / (k - k0 + 1), -g, k


def optimal(x, y, g):
    """Conditions d’optimalité : les sommes cumulées de y − x restent dans [−g ; g], au bord là où x saute."""
    s, d = np.cumsum(y - x), np.diff(x)
    saute = np.abs(d) > 1e-9
    return bool(abs(s[-1]) < 1e-8 and np.abs(s).max() <= g + 1e-8 and np.all(np.abs(s[:-1][saute] + g * np.sign(d[saute])) < 1e-8))


def lissage(N):
    v, V = np.linalg.eigh(np.diff(np.eye(N), axis=0).T @ np.diff(np.eye(N), axis=0))
    return lambda y, b: V @ ((V.T @ y) / (1 + b * b * v))


# Le simulateur : deux signaux de 80 points, un seul tirage de bruit chacun.
relief = np.full(80, 2.0)
relief[12:14], relief[32:56] = 8, 4
pente = np.interp(np.arange(80), [0, 19, 59, 79], [2, 2, 8, 8])
r = np.random.default_rng(GRAINE + [1])
bruit = r.normal(size=(2, 80)) * 0.4
DOSES = [0, 1, 2, 4, 8]
lis80 = lissage(80)
sim = {}
for nom, v, b in (('relief', relief, bruit[0]), ('pente', pente, bruit[1])):
    y = np.round(v + b, 1)
    sim[nom] = {'vrai': ar(v, 4), 'y': y.tolist(), 'cas': []}
    for g in DOSES:
        for genre, x in (('tv', tv1d(y, g)), ('lisse', lis80(y, g))):
            sim[nom]['cas'].append({'dose': g, 'genre': genre, 'x': ar(x, 6), 'erreur': ar(rms(x - v))})
            if genre == 'tv':
                assert optimal(x, y, g)
sortie['simulateur'] = sim
# Sans bruit : pic et plateau du relief, puis leurs doses de disparition.
sortie['contraste'] = {str(g): [ar(tv1d(relief, g)[12] - tv1d(relief, g)[5], 3), ar(tv1d(relief, g)[40] - tv1d(relief, g)[70], 3)] for g in (1, 2, 4, 8)}
creneau = np.array([2.0] * 40 + [8.0] * 10 + [2.0] * 40)
sortie['creneau'] = {str(g): ar(tv1d(creneau, g)[[0, 45]], 4) for g in (1, 5)}
sortie['creneau']['au_bout'] = ar(tv1d(creneau[40:], 5)[0], 4)

# Pente droite bruitée : paliers de la variation totale, sur beaucoup de tirages.
r = np.random.default_rng(GRAINE + [2])
rampe = np.linspace(0, 10, 100)
plats, pas_lisses = [], []
lis100 = lissage(100)
for _ in range(200):
    y = rampe + 0.5 * r.normal(size=100)
    x = tv1d(y, 2)
    plats.append(np.mean(np.abs(np.diff(x)) < 1e-9))
    pas_lisses.append(np.mean(np.abs(np.diff(lis100(y, 5))) < 0.01))
sortie['escaliers'] = {'plats': ar(np.mean(plats)), 'plats_min': ar(np.min(plats)), 'lisse': ar(np.mean(pas_lisses))}
sortie['vt_exemples'] = [int(np.abs(np.diff(v)).sum()) for v in ([2, 2, 5, 5, 3], [0, 0, 0, 10, 10, 10], [0, 2, 4, 6, 8, 10])]
sortie['carres_exemples'] = [int((np.diff(v) ** 2).sum()) for v in ([0, 0, 0, 10, 10, 10], [0, 2, 4, 6, 8, 10])]


def desaccord(methode, y, sigma, bas, haut, tours=14):
    """Dose dont l’écart typique aux mesures vaut sigma (échelle logarithmique, coupée en deux)."""
    for _ in range(tours):
        m = np.sqrt(bas * haut)
        bas, haut = (m, haut) if rms(methode(y, m) - y) < sigma else (bas, m)
    return methode(y, bas), bas


def moyenne(y, k):
    c = np.r_[0, np.cumsum(np.pad(y, k, mode='reflect'))]
    return (c[2 * k + 1:] - c[:-2 * k - 1]) / (2 * k + 1) if k else y


# La ligne de l’image, lue pixel par pixel.
r = np.random.default_rng(GRAINE + [3])
yl = np.round(ligne + 0.5 * r.normal(size=n), 1)
x, g = desaccord(tv1d, yl, 0.5, 0.01, 50)
xl, bl = desaccord(lissage(n), yl, 0.5, 0.01, 50)
sortie['ligne'] = {'vrai': ligne.tolist(), 'y': yl.tolist(), 'dose': ar(g, 1), 'x': ar(x, 2), 'beta': ar(bl), 'lisse': ar(xl), 'erreurs': [ar(rms(v - ligne)) for v in (yl, xl, x)]}

# Duel : trois familles, cinq méthodes, même règle (l’écart typique vaut sigma).
N, sigma, ESSAIS = 128, 0.5, 100
t = np.arange(N)
lisN = lissage(N)
HN = haar_matrice(N)


def haar(y, g):
    """Seuil doux sur les coefficients de Haar, sauf le premier, qui porte la moyenne."""
    c = HN @ y
    c[1:] = doux(c[1:], g)
    return HN.T @ c


def paliers(r):
    c = np.sort(r.choice(np.arange(8, N - 8), 4, replace=False))
    return np.repeat(r.uniform(0, 10, 5), np.diff(np.r_[0, c, N]))


def onde(r):
    return 5 + 4 * np.sin(2 * np.pi * (r.uniform(0.7, 1.5) * t / N + r.uniform()))


def eclats(r):
    x = np.zeros(N)
    x[r.choice(N, 8, replace=False)] = r.uniform(3, 10, 8)
    return x


r = np.random.default_rng(GRAINE + [4])
duel = {}
for f in (paliers, onde, eclats):
    e = {m: [] for m in ('rien', 'moyenne', 'lisse', 'tv', 'haar', 'seuil')}
    mieux = {m: [] for m in e}
    for j in range(ESSAIS):
        v = f(r)
        y = v + sigma * r.normal(size=N)
        e['rien'].append(rms(y - v))
        k = max(k for k in range(16) if rms(moyenne(y, k) - y) <= sigma or k == 0)
        e['moyenne'].append(rms(moyenne(y, k) - v))
        e['lisse'].append(rms(desaccord(lisN, y, sigma, 0.01, 100)[0] - v))
        e['tv'].append(rms(desaccord(tv1d, y, sigma, 0.01, 100, 11)[0] - v))
        e['seuil'].append(rms(desaccord(doux, y, sigma, 0.01, 10)[0] - v))
        e['haar'].append(rms(desaccord(haar, y, sigma, 0.01, 10, 11)[0] - v))
        if j < 25:
            mieux['rien'].append(e['rien'][-1])
            mieux['haar'].append(min(rms(haar(y, g) - v) for g in np.geomspace(0.05, 5, 14)))
            mieux['moyenne'].append(min(rms(moyenne(y, k) - v) for k in range(16)))
            mieux['lisse'].append(min(rms(lisN(y, b) - v) for b in np.geomspace(0.1, 60, 20)))
            mieux['tv'].append(min(rms(tv1d(y, g) - v) for g in np.geomspace(0.05, 12, 14)))
            mieux['seuil'].append(min(rms(doux(y, g) - v) for g in np.geomspace(0.02, 5, 20)))
    duel[f.__name__] = {
        'erreur': {m: ar(np.mean(w)) for m, w in e.items()}, 'ecart_type': {m: ar(np.std(w), 3) for m, w in e.items()}, 'verite': {m: ar(np.mean(w)) for m, w in mieux.items()},
        'tv_bat_lisse': int(np.sum(np.array(e['tv']) < np.array(e['lisse']))),
    }
sortie['duel'] = duel

# --- 5. Mesurer moins ----------------------------------------------------------------------------------------------
r = np.random.default_rng(GRAINE + [5])
reussites = {}
for s in range(5, 20, 2):
    k = 0
    for _ in range(40):
        A = r.choice([-1.0, 1.0], (32, 64))
        x = np.zeros(64)
        x[r.choice(64, s, replace=False)] = r.normal(size=s)
        u = linprog(np.ones(128), A_eq=np.hstack([A, -A]), b_eq=A @ x, method='highs').x
        k += bool(np.abs(u[:64] - u[64:] - x).max() < 1e-3)
    reussites[s] = k
sortie['reussites'] = reussites
# Deux pièces toujours du même côté, ou presque : la norme 1 se trompe de pièce.
A = np.array([[1.0, 0, 0.4], [0, 1, 0.4]])
u = linprog(np.ones(6), A_eq=np.hstack([A, -A]), b_eq=A @ [0, 0, 5], method='highs').x
sortie['piege'] = ar(u[:3] - u[3:])

NP, m = n * n, 256
G2 = D2.T @ D2
P0 = np.linalg.inv(G2 + 1e-6 * np.eye(NP))
gi = np.arange(n)


def image_tv(A, Y, sigma=0.1, rho=0.3, tours=200, dose=0.05):
    """ADMM pour ½|y − A x|² + γ Σ |différences| ; γ est ajusté pour que l’écart typique vaille sigma (un nombre, ou un par colonne)."""
    K = np.linalg.inv(A.T @ A + rho * G2)
    M, q = K @ (A.T @ Y), Y.shape[1]
    g, z = np.full(q, dose), np.zeros((len(D2), q))
    u = z.copy()
    coupe = n * (n - 1)
    for k in range(tours):
        w = rho * (z - u)
        a, b, o = w[:coupe].reshape(n, n - 1, q), w[coupe:].reshape(n - 1, n, q), np.zeros((n, n, q))
        o[:, 1:] += a
        o[:, :-1] -= a
        o[1:] += b
        o[:-1] -= b
        X = M + K @ o.reshape(NP, q)
        I3 = X.reshape(n, n, q)
        d = np.concatenate([(I3[:, 1:] - I3[:, :-1]).reshape(coupe, q), (I3[1:] - I3[:-1]).reshape(coupe, q)]) + u
        z = doux(d, g / rho)
        u = d - z
        if k % 10 == 9 and k < 0.8 * tours:
            f = np.clip((sigma / rms(A @ X - Y, 0)) ** 0.7, 0.5, 2)
            g, u = g * f, u * f
    return X, g


def image_lisse(A, Y, sigma=0.1):
    e, U = np.linalg.eigh(A @ P0 @ A.T)
    c, e = U.T @ Y, np.maximum(e, 0)[:, None]
    X = np.empty((NP, Y.shape[1]))
    for j in range(Y.shape[1]):
        bas, haut = 1e-4, 1e4
        for _ in range(40):
            b = np.sqrt(bas * haut)
            bas, haut = (b, haut) if rms(b / (e + b) * c[:, [j]]) < sigma else (bas, b)
        X[:, j] = P0 @ A.T @ (U @ (c[:, j] / (e[:, 0] + bas)))
    return X


def plaques(r):
    x = np.full((n, n), r.uniform(0, 10))
    for _ in range(3):
        (a, b), (h, l) = r.integers(1, 20, 2), r.integers(5, 16, 2)
        x[a:a + h, b:b + l] = r.uniform(0, 10)
    return x


def disques(r):
    x = np.full((n, n), r.uniform(0, 10))
    for _ in range(3):
        a, b = r.uniform(6, 26, 2)
        x[(gi[:, None] - a) ** 2 + (gi - b) ** 2 < r.uniform(3, 8) ** 2] = r.uniform(0, 10)
    return x


def taches(r):
    x = np.full((n, n), 2.0)
    for _ in range(3):
        a, b = r.uniform(4, 28, 2)
        x += r.uniform(1, 2.6) * np.exp(-((gi[:, None] - a) ** 2 + (gi - b) ** 2) / 2 / r.uniform(4, 7) ** 2)
    return x


def grains(r):
    return r.uniform(0, 10, (n, n))


r = np.random.default_rng(GRAINE + [6])
Q = 8
familles = [lambda r: image, plaques, disques, taches, grains]
X = np.array([f(r).ravel() for f in familles for _ in range(Q)]).T
masques = r.choice([-1.0, 1.0], (512, NP)) / n
blocs = np.array([np.kron(np.repeat(np.eye(16)[a], 2), np.repeat(np.eye(16)[b], 2)) / 2 for a in range(16) for b in range(16)])
W = 0.1 * r.normal(size=(512, 5 * Q))
W1 = np.array([np.interp((gi - 0.5) / 2, np.arange(16), e) for e in np.eye(16)]).T
Ym, Yb = masques[:m] @ X + W[:m], blocs @ X + W[:m]
ZT, gT = image_tv(masques[:m], Ym)
resultats = {
    'blocs_etales': np.array([(W1 @ (v / 2).reshape(16, 16) @ W1.T).ravel() for v in Yb.T]).T, 'blocs_repetes': blocs.T @ Yb,
    'blocs_tv': image_tv(blocs, Yb)[0], 'masques_tv': ZT, 'masques_lisse': image_lisse(masques[:m], Ym),
}
sortie['images'] = {
    nom: dict(zip(('scene', 'plaques', 'disques', 'taches', 'grains'), [[ar(np.mean(v)), ar(np.max(v), 1)] for v in rms(Z - X, 0).reshape(5, Q)]))
    for nom, Z in resultats.items()}
sortie['images']['norme2'] = ar(rms((np.linalg.pinv(masques[:m]) @ Ym[:, 0]) - X[:, 0]))
# 64 mesures gardées à part : écart de prévision, et l’erreur typique que l’on en déduit sans la vérité.
q = np.sqrt(np.mean(rms(masques[m:m + 64] @ (ZT - X) - W[m:m + 64], 0).reshape(5, Q) ** 2, axis=1))
sortie['a_part'] = {nom: [ar(v), ar(np.sqrt(v * v - 0.01))] for nom, v in zip(('scene', 'plaques', 'disques', 'taches', 'grains'), q)}

# Les images de la carte « image » : mêmes tirages que le programme 03, en dixièmes de niveau.
r = np.random.default_rng(GRAINE)
Ap = r.choice([-1, 1], (m, NP)) / n
yp = (Ap @ image.ravel() + 0.1 * r.normal(size=m))[:, None]
bp = image.reshape(16, 2, 16, 2).mean((1, 3)) + 0.05 * r.normal(size=(16, 16))
vues = {'tv': image_tv(Ap, yp)[0], 'blocs': W1 @ bp @ W1.T, 'blocs_tv': image_tv(blocs, 2 * bp.reshape(-1, 1))[0], 'lisse': image_lisse(Ap, yp)}
sortie['blocs_bruts'] = ar(rms(bp.repeat(2, 0).repeat(2, 1) - image))
sortie['vues'] = {k: {'erreur': ar(rms(v.ravel() - image.ravel())), 'dixiemes': np.round(v.ravel() * 10).astype(int).tolist()} for k, v in vues.items()}

sortie['masque'] = {'signes': ''.join('+' if v > 0 else '-' for v in Ap[0]), 'lecture': ar(yp[0, 0])}

# --- 6. Séries longues, hors du JSON -------------------------------------------------------------------------------
# uv run --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/parcimonie-et-variation-totale.py --complet
# Environ une minute. Erreur typique moyenne [plus petite ; plus grande], 256 mesures sauf mention, noté le 2026-12-24 :
# 256, scène                         0.079 [0.049 ; 0.099]
# 256, scène tournée de 45°          0.128 [0.089 ; 0.177]
# 256, disques                       0.098 [0.055 ; 0.168]
# 256, taches                        0.178 [0.118 ; 0.223]
# bruit supposé 0,07                 0.075 [0.050 ; 0.098]
# bruit supposé 0,13                 0.109 [0.082 ; 0.129]
# bruit supposé 0,2                  0.193 [0.162 ; 0.218]
# masques 0 ou 1, puis soustraction  0.183 [0.126 ; 0.264]
# 128, scène                         0.276 [0.113 ; 0.520]
# 64, scène                          1.250 [0.952 ; 1.450]
# blocs et peu de sauts, scène       0.569 [0.567 ; 0.572]
# 256 cosinus lents, scène           0.034 [0.024 ; 0.042]
# 1 pièce(s) fausse(s) : liste exacte 298 fois sur 300
# 2 pièce(s) fausse(s) : liste exacte 291 fois sur 300
# 3 pièce(s) fausse(s) : liste exacte 189 fois sur 300
# 4 pièce(s) fausse(s) : liste exacte 105 fois sur 300
def complet(JEUX=10, P=8):
    """Dix jeux de masques, huit bruits par jeu ; puis 300 tirages de pièces par ligne."""
    def dire(nom, e):
        print(f'# {nom:34} {np.mean(e):.3f} [{np.min(e):.3f} ; {np.max(e):.3f}]', flush=True)

    p, q = (gi[:, None] + gi - 31) / np.sqrt(2), (gi - gi[:, None]) / np.sqrt(2)
    tournee = np.full((n, n), 2.0)  # une scène semblable, tournée de 45°
    tournee[(np.abs(p + 3) < 7) & (np.abs(q + 5) < 6)] = 8
    tournee[(np.abs(p - 5) < 6) & (np.abs(q - 7) < 3.5)] = 6
    lents = sorted((a * a + b * b, a, b) for a in range(n) for b in range(n))[:m]
    lents = np.array([np.kron(C[a], C[b]) for _, a, b in lents])
    res = {}
    for jeu in range(JEUX):
        r = np.random.default_rng(GRAINE + [7, jeu])
        A = r.choice([-1.0, 1.0], (m, NP)) / n
        X = np.array([f(r).ravel() for f in (lambda r: image, lambda r: tournee, disques, taches) for _ in range(P)]).T
        W = 0.1 * r.normal(size=(m, 4 * P))
        S, B = X[:, :P], W[:, :P]
        soustrait = A @ S + 2 * B - 0.1 * r.normal(size=P)  # deux fois le masque 0 ou 1, moins la lumière totale
        bloc = np.hstack([A @ X + W] + [A @ S + B] * 3 + [soustrait])
        suppose = np.repeat([0.1] * 4 + [0.07, 0.13, 0.2, 0.1 * np.sqrt(5)], P)
        Z = image_tv(A, bloc, suppose)[0]
        noms = ['256, scène', '256, scène tournée de 45°', '256, disques', '256, taches', 'bruit supposé 0,07', 'bruit supposé 0,13', 'bruit supposé 0,2', 'masques 0 ou 1, puis soustraction']
        for k, nom in enumerate(noms):
            res.setdefault(nom, []).extend(rms(Z[:, k * P:(k + 1) * P] - X[:, (k if k < 4 else 0) * P:][:, :P], 0))
        for nb in (128, 64):
            res.setdefault(f'{nb}, scène', []).extend(rms(image_tv(A[:nb], (A @ S + B)[:nb])[0] - S, 0))
        for nom, M in (('blocs et peu de sauts, scène', blocs), ('256 cosinus lents, scène', lents)):
            res.setdefault(nom, []).extend(rms(image_tv(M, M @ S + B)[0] - S, 0))
    for nom, e in res.items():
        dire(nom, e)
    r = np.random.default_rng(GRAINE + [8])
    for k in (1, 2, 3, 4):
        bons = 0
        for _ in range(300):
            M, x0, ou = r.choice([-1, 1], (12, 24)), np.zeros(24), r.choice(24, k, replace=False)
            x0[ou] = r.choice([-1, 1], k) * r.uniform(1.5, 3, k)
            x = ista(M, M @ x0 + 0.1 * r.normal(size=12), 2, 0.01)[0]
            bons += set(np.flatnonzero(np.abs(x) > 0.1)) == set(ou)
        print(f'# {k} pièce(s) fausse(s) : liste exacte {bons} fois sur 300', flush=True)


if __name__ == '__main__':
    if '--complet' in sys.argv:
        complet()
    else:
        print(json.dumps(sortie, ensure_ascii=False))
