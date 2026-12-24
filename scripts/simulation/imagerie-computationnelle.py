"""Référence de « Reconstruction 3D et imagerie computationnelle » : faisceaux, ouverture codée, phase, conception conjointe.
`--complet` (environ 5 minutes) ajoute des séries longues sur la sortie d’erreur, sans changer le JSON. La leçon en cite : 473 essais
sur 500 et 100 départs dix fois plus faux (carte 9), 12 autres départs (carte 24), 500 départs et 2 000 tours (carte 21)."""
import functools
import json
import os
import sys
import time

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')

import numpy as np

COMPLET = '--complet' in sys.argv
GRAINE = 2026, 83
T0 = time.perf_counter()
sortie = {}


def dire(*v):
    print(f'{time.perf_counter() - T0:6.1f} s', *v, file=sys.stderr, flush=True)


def ar(v, d=0):
    return [ar(w, d) for w in v] if np.ndim(v) else round(float(v), d) + 0.0


# --- 1. Deux vues --------------------------------------------------------------------------------------------------
f, base = 800.0, 100.0
z = lambda d: f * base / d
sortie['deux_vues'] = {
    'disparites': [ar(f * base / Z, 1) for Z in (500, 1000)], 'un_pixel': [ar(z(161), 1), ar(z(79), 1)],
    'demi_degre': [ar(f * np.tan(np.radians(0.5)), 1), ar(z(160 - f * np.tan(np.radians(0.5))), 0)],
}

# --- 2. Ajustement de faisceaux : 6 caméras, 30 points, tous vus partout ----------------------------------------------
nc, npt = 6, 30


def rot(w):
    a = np.linalg.norm(w)
    if a < 1e-12:
        return np.eye(3)
    k = w / a
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


# même scène, même bruit et même départ que le programme 01-faisceaux.py
r = np.random.default_rng([*GRAINE, 1])
Xv = r.uniform(-100, 100, (npt, 3))
Xv[0], Xv[1] = (-50, 0, 0), (50, 0, 0)  # la règle de 100 mm
wv = np.radians([[10.0, a, 0] for a in (-50, -30, -10, 10, 30, 50)])
Rv, tv = np.array([rot(w) for w in wv]), np.tile([0.0, 0, 600], (nc, 1))


def projeter(R, t, X):
    Y = np.einsum('cij,pj->cpi', R, X) + t[:, None]
    return f * Y[..., :2] / Y[..., 2:], Y


def jacobienne(R, Y):
    P = np.zeros((nc, npt, 2, 3))
    P[..., 0, 0] = P[..., 1, 1] = f / Y[..., 2]
    P[..., :, 2] = -f * Y[..., :2] / Y[..., 2:] ** 2
    K = np.zeros((nc, npt, 3, 3))
    K[..., 0, 1], K[..., 0, 2], K[..., 1, 0] = Y[..., 2], -Y[..., 1], -Y[..., 2]
    K[..., 1, 2], K[..., 2, 0], K[..., 2, 1] = Y[..., 0], Y[..., 1], -Y[..., 0]
    J = np.zeros((nc, npt, 2, 6 * nc + 3 * npt))
    PK, PR = P @ K, np.einsum('cpij,cjk->cpik', P, R)
    for c in range(nc):
        J[c, :, :, 6 * c:6 * c + 3], J[c, :, :, 6 * c + 3:6 * c + 6] = PK[c], P[c]
    for p in range(npt):
        J[:, p, :, 6 * nc + 3 * p:6 * nc + 3 * p + 3] = PR[:, p]
    return J.reshape(-1, 6 * nc + 3 * npt)


def ajuster(y, R, t, X, huber=None):
    """Levenberg-Marquardt ; `huber` : seuil en pixels du coût qui ne grandit plus qu’en ligne droite."""
    lam = 1e-3

    def cout(e):
        a = np.sqrt((e ** 2).sum(-1))
        return (a * a if huber is None else np.where(a < huber, a * a, 2 * huber * a - huber ** 2)).sum()

    u, Y = projeter(R, t, X)
    e = y - u
    S, essais = cout(e), 0
    for _ in range(60):
        J, a = jacobienne(R, Y), np.sqrt((e ** 2).sum(-1))
        w = np.ones_like(a) if huber is None else np.minimum(1, huber / np.maximum(a, 1e-9))
        w = np.repeat(w.ravel(), 2)
        g, H = J.T @ (w * e.ravel()), J.T @ (w[:, None] * J)
        while lam < 1e12:
            essais += 1
            d = np.linalg.solve(H + lam * np.diag(np.diag(H)), g)
            q = [rot(d[6 * c:6 * c + 3]) for c in range(nc)]
            R2 = np.array([q[c] @ R[c] for c in range(nc)])
            t2 = np.array([q[c] @ t[c] + d[6 * c + 3:6 * c + 6] for c in range(nc)])
            X2 = X + d[6 * nc:].reshape(-1, 3)
            u2, Y2 = projeter(R2, t2, X2)
            S2 = cout(y - u2)
            if S2 < S:
                break
            lam *= 10
        else:
            break
        fini = S - S2 < 1e-8 * S
        R, t, X, Y, e, S, lam = R2, t2, X2, Y2, y - u2, S2, lam / 10
        if fini:
            break
    return R, t, X, e, essais


def longueur(X):
    """Distance entre les points 3 et 4, en mm, si la règle (points 1 et 2) mesure 100 mm."""
    return 100 * np.linalg.norm(X[3] - X[2]) / np.linalg.norm(X[1] - X[0])


def marge(R, t, X, e):
    """Écart type annoncé pour la longueur, sans la vérité ; et valeurs singulières de J."""
    J = jacobienne(R, projeter(R, t, X)[1])
    d, k, o, g = X[3] - X[2], X[1] - X[0], 6 * nc, np.zeros(J.shape[1])
    nd, nk, L = np.linalg.norm(d), np.linalg.norm(k), longueur(X)
    g[o + 9:o + 12], g[o + 6:o + 9] = 100 * d / nd / nk, -100 * d / nd / nk
    g[o + 3:o + 6], g[o:o + 3] = -L * k / nk ** 2, L * k / nk ** 2
    v, V = np.linalg.eigh(J.T @ J)
    s2 = (e ** 2).sum() / (J.shape[0] - J.shape[1] + 7)
    return np.sqrt(s2 * ((V[:, 7:].T @ g) ** 2 / v[7:]).sum()), v


def depart(r, k=1.0):
    """Départ faux d’environ 0,03 radian par angle et 10 mm par coordonnée."""
    d = k * r.normal(0, 1, 6 * nc + 3 * npt)
    c = d[:6 * nc].reshape(nc, 6)
    return np.array([rot(w) for w in wv + 0.03 * c[:, :3]]), tv + 10 * c[:, 3:], Xv + 10 * d[6 * nc:].reshape(npt, 3)


def typique(e):
    return np.sqrt(np.mean(e ** 2))


STUDENT = 1.97  # 241 degrés de liberté, 95 %
u0, Y0 = projeter(Rv, tv, Xv)
y = u0 + r.normal(0, 0.5, u0.shape)
D = depart(r)
R1, t1, X1, e1, essais = ajuster(y, *D)
um, val = marge(R1, t1, X1, e1)
J0 = jacobienne(Rv, Y0)
JJ = J0.T @ J0
sortie['faisceaux'] = {
    'inconnues': 6 * nc + 3 * npt, 'equations': 2 * nc * npt, 'nulles': int((val < 1e-9 * val[-1]).sum()),
    'jac_non_nuls': ar(100 * np.mean(np.abs(J0) > 1e-9), 1), 'jtj_non_nuls': int((np.abs(JJ) > 1e-6).sum()), 'jtj_cases': JJ.size,
    'vraie': ar(longueur(Xv), 1), 'trouvee': ar(longueur(X1), 1), 'marge': ar(STUDENT * um, 1), 'avant': ar(longueur(D[2]), 1),
    'reproj_avant': ar(typique(y - projeter(*D)[0]), 0), 'reproj_apres': ar(typique(e1), 2), 's': ar(np.sqrt((e1 ** 2).sum() / 241), 2), 'essais': essais,
    'pixels': [ar(np.abs(u0).max(), 0)], 'distances': [ar(Y0[..., 2].min(), 0), ar(Y0[..., 2].max(), 0)],
}


def serie(n, faute=0.0, k=1.0, graine=2):
    r = np.random.default_rng([*GRAINE, graine])
    E, M, B, H, vu, rate = [], [], [], [], 0, 0
    for i in range(n):
        y, D = u0 + r.normal(0, 0.5, u0.shape), depart(r, k)
        c, p, a = r.integers(nc), 2 + i % 2, r.uniform(0, 2 * np.pi)
        y[c, p] += faute * np.array([np.cos(a), np.sin(a)])
        R, t, X, e, _ = ajuster(y, *D)
        rate += typique(e) > 1 and not faute
        E.append(longueur(X) - longueur(Xv))
        M.append(marge(R, t, X, e)[0])
        B.append(longueur(D[2]) - longueur(Xv))
        if faute:
            a = (e ** 2).sum(-1)
            vu += np.unravel_index(a.argmax(), a.shape) == (c, p)
            H.append(longueur(ajuster(y, *D, huber=1.0)[2]) - longueur(Xv))
    E, M = np.array(E), np.array(M)
    s = {'ecart_type': ar(E.std(), 1), 'annonce': ar(M.mean(), 1), 'dans_marge': int((np.abs(E) < STUDENT * M).sum()), 'sur': n, 'depart': ar(typique(np.array(B)), 0), 'rates': int(rate)}
    if faute:
        s |= {'erreur': ar(typique(E), 1), 'huber': ar(typique(np.array(H)), 1), 'plus_grand_residu': int(vu)}
    return s


sortie['faisceaux']['serie'] = serie(100)
sortie['faisceaux']['faute'] = serie(40, 40.0, graine=3)
dire('faisceaux', sortie['faisceaux'])
if COMPLET:
    dire('500 essais', serie(500, graine=12))
    dire('fautes', serie(200, 20.0, graine=13), serie(200, 100.0, graine=14))
    for k in (3, 6, 10):
        dire('départ', k, serie(100, k=k, graine=15))

# --- 3. Ouvertures : 97 cases, une tache de 11 pixels ------------------------------------------------------------------
n = 64
nu = np.fft.fftfreq(n)
KX, KY = nu[:, None], np.fft.rfftfreq(n)[None, :]
D2 = 4 * np.sin(np.pi * KX) ** 2 + 4 * np.sin(np.pi * KY) ** 2
POIDS = np.where((KY == 0) | (KY == 0.5), 1.0, 2.0) * np.ones((n, 1)) / n ** 2  # demi-plan de Fourier
g = np.arange(11) - 5
CASES = np.array([(i, j) for i in g for j in g if i * i + j * j <= 30])
A = len(CASES)
R2 = (CASES ** 2).sum(1)


@functools.cache
def motifs(s=1.0):
    """Une colonne par case ouverte ; s : taille de la tache par rapport à celle prévue."""
    e = np.exp(-2j * np.pi * s * (KX[..., None] * CASES[:, 0] + KY[..., None] * CASES[:, 1]))
    return e * (np.sinc(KX * s) / np.sinc(KX) * np.sinc(KY * s) / np.sinc(KY))[..., None] / A


M1 = motifs()
rond = lambda k: (R2 <= k).astype(float)
RONDS = [rond(k) for k in sorted(set(R2.tolist()))]


def etiquette(r):
    """Étiquette au hasard : fond, 4 à 8 plaques, 3 groupes de traits ; valeurs de 0 (noir) à 1 (blanc)."""
    x = np.full((n, n), r.uniform(0.1, 0.5))
    for _ in range(r.integers(4, 9)):
        (h, l), (i, j) = r.integers(4, 28, 2), r.integers(0, n, 2)
        x[np.ix_((i + np.arange(h)) % n, (j + np.arange(l)) % n)] = r.uniform(0.05, 1)
    for _ in range(3):
        p, (i, j), v = r.integers(1, 4), r.integers(0, n, 2), r.uniform(0.05, 1)
        for k in range(3):
            x[np.ix_((i + np.arange(14)) % n, (j + 2 * k * p + np.arange(p)) % n)] = v
    return x


r = np.random.default_rng([*GRAINE, 4])
# 40 étiquettes d’essai (plaques et doses), puis 100 étiquettes de test, jamais utilisées avant de juger
DROITES, TEST_DROITES = np.array([etiquette(r) for _ in range(40)]), np.array([etiquette(r) for _ in range(100)])
deux_sens = lambda X: np.array([x.T if i % 2 else x for i, x in enumerate(X)])  # une étiquette sur deux est tournée
APP, TEST = deux_sens(DROITES), deux_sens(TEST_DROITES)
sortie['etiquettes_distinctes'] = len({x.tobytes() for y in (*DROITES, *TEST_DROITES) for x in (y, y.T.copy())}) // 2
F, I = np.fft.rfft2, lambda X: np.fft.irfft2(X, s=(n, n))
spectre = lambda X: (np.abs(F(X - X.mean((1, 2), keepdims=True))) ** 2).mean(0) / n ** 2
S, MOY = spectre(APP), APP.mean()
DOSES = 10 ** np.linspace(-3, 0.5, 71)


def variance(t, bruit, photons=0):
    """Bruit constant (part du blanc), plus celui des photons (nombre reçu par un pixel blanc, ouverture pleine)."""
    return bruit ** 2 + (t.mean() * MOY / photons if photons else 0)


Q = DOSES[:, None] ** 2 * D2.ravel()[1:]
DEJA = {}


def regler(t, bruit, photons=0):
    """Dose qui donne la plus petite erreur typique attendue sur les 40 étiquettes d’essai, et cette erreur."""
    cle = t.tobytes(), bruit, photons
    if cle not in DEJA:
        u, b = (np.abs(M1 @ t) ** 2).ravel()[1:], variance(t, bruit, photons)
        e = np.sqrt((((S.ravel()[1:] * Q * Q + b * u) / (u + Q) ** 2) * POIDS.ravel()[1:]).sum(1))
        DEJA[cle] = DOSES[int(np.argmin(np.round(e, 9)))], e.min()
    return DEJA[cle]


def restaurer(y, t, dose):
    H, q = M1 @ t, dose ** 2 * D2
    q[0, 0] = 1e-12
    return I(H.conj() * F(y) / (np.abs(H) ** 2 + q))


FT, GRAIN = F(TEST), np.random.default_rng([*GRAINE, 6]).standard_normal(TEST.shape)


def photos(t, bruit, photons=0, s=1.0):
    """Les 100 étiquettes jamais vues, avec le même grain pour toutes les ouvertures."""
    y = I(motifs(s) @ t * FT)
    if photons:
        y = np.random.default_rng([*GRAINE, 10]).poisson(np.round(np.maximum(y, 0) * photons, 6)) / photons
    return y + bruit * GRAIN


def rms(e):
    return np.sqrt(np.mean(e ** 2, axis=(-2, -1)))


def brute(t, bruit, photons=0, s=1.0):
    """Ne rien faire : la photo, seulement éclaircie pour compenser les cases fermées."""
    return ar(rms(photos(t, bruit, photons, s) / t.mean() - TEST).mean(), 3)


# le code : 49 cases ouvertes sur 97 ; parmi 1 500 tirages, celui dont l’onde la plus faible est la plus forte
r = np.random.default_rng([*GRAINE, 5])
meilleur = -1.0
for _ in range(15):
    T = np.array([r.permutation(A) < 49 for _ in range(100)]).astype(float)
    m = np.round(np.abs(M1.reshape(-1, A)[1:] @ T.T).min(0), 9)
    if m.max() > meilleur:
        meilleur, CODE = m.max(), T[int(m.argmax())]
PLEIN, PETIT = rond(30), rond(16)
FIXES = {'plein': PLEIN, 'petit': PETIT, 'code': CODE}


def dessin_masque(t):
    m = np.zeros((11, 11), int)
    m[tuple((CASES[t > 0.5] + 5).T)] = 1
    return [''.join(map(str, v)) for v in m]


tout = POIDS * n ** 2
sortie['ouvertures'] = {
    k: {'cases': int(t.sum()), 'faibles': int((tout * (np.abs(M1 @ t) < 0.02)).sum()), 'mini': ar(100 * np.abs(M1 @ t).min(), 2)} for k, t in FIXES.items()}
sortie['code'] = dessin_masque(CODE)
BRUITS = (0.003, 0.01, 0.03, 0.1)


BANCS = {}


def banc(t, bruit, photons=0, s=1.0):
    cle = t.tobytes(), bruit, photons, s
    if cle not in BANCS:
        BANCS[cle] = rms(restaurer(photos(t, bruit, photons, s), t, regler(t, bruit, photons)[0]) - TEST)
    return BANCS[cle]


def resume(e, d=3):
    return [ar(e.mean(), d), ar(e.std(), d)]


sortie['bruit'] = {}
for b in BRUITS:
    e = {k: banc(t, b) for k, t in FIXES.items()}
    brut = rms(photos(PLEIN, b) - TEST)
    sortie['bruit'][str(b)] = {k: resume(v) for k, v in e.items()} | {'rien': resume(brut), 'code_bat_plein': int((e['code'] < e['plein']).sum()), 'code_bat_petit': int((e['code'] < e['petit']).sum()),
                                                                     'doses': {k: ar(regler(t, b)[0], 4) for k, t in FIXES.items()}}
sortie['bruit']['place'] = {  # la plaque est la meilleure des trois à 0,3 %, la dernière à 3 %
    'premiere_03': int((banc(CODE, 0.003) < np.minimum(banc(PLEIN, 0.003), banc(PETIT, 0.003))).sum()), 'derniere_3': int((banc(CODE, 0.03) > np.maximum(banc(PLEIN, 0.03), banc(PETIT, 0.03))).sum())}
dire('bruit', json.dumps(sortie['bruit']))

# --- 5 (préparé ici). Descente sur la plaque et la dose, par mode inverse ------------------------------------------------
MM, SS, DD, PP = M1.reshape(-1, A)[1:], S.ravel()[1:], D2.ravel()[1:], POIDS.ravel()[1:]


def perte(th, ld, bruit, photons=0):
    """Carré moyen de l’erreur attendue, et ses dérivées par rapport à θ (cases) et ln(dose)."""
    t = 1 / (1 + np.exp(-th))
    H = MM @ t
    u, q, b = np.abs(H) ** 2, np.exp(2 * ld) * DD, variance(t, bruit, photons)
    N, d = SS * q * q + b * u, u + q
    gu, gq = PP * (b * d - 2 * N) / d ** 3, PP * (2 * SS * q * d - 2 * N) / d ** 3
    gt = 2 * ((gu * H.conj()) @ MM).real
    if photons:
        gt = gt + (PP * u / d ** 2).sum() * MOY / photons / A
    return (PP * N / d ** 2).sum(), gt * t * (1 - t), 2 * (gq * q).sum()


def concevoir(bruit, photons=0, departs=2, tours=250, graine=7):
    """Plusieurs départs au hasard ; la meilleure plaque, une fois ses cases arrondies à 0 ou 1."""
    r, fin = np.random.default_rng([*GRAINE, graine]), []
    for _ in range(departs):
        th, ld = r.normal(0, 1, A), np.log(0.05)
        m, v = np.zeros(A + 1), np.zeros(A + 1)
        for k in range(1, tours + 1):
            _, a, c = perte(th, ld, bruit, photons)
            d = np.append(a, c)
            m, v = 0.9 * m + 0.1 * d, 0.99 * v + 0.01 * d * d
            pas = 0.08 * m / (1 - 0.9 ** k) / np.sqrt(v / (1 - 0.99 ** k) + 1e-30)
            th, ld = np.round(th - pas[:-1], 6), round(float(ld - pas[-1]), 6)
        t = (th > 0).astype(float)
        fin.append((round(float(regler(t, bruit, photons)[1]), 6), t))
    fin.sort(key=lambda w: w[0])
    return fin[0][1], [w[0] for w in fin]


# contrôle du gradient
r = np.random.default_rng([*GRAINE, 8])
th, d = r.normal(0, 1, A), r.normal(0, 1, A + 1)
h = 1e-5
num = (perte(th + h * d[:-1], -3 + h * d[-1], 0.01, 500)[0] - perte(th - h * d[:-1], -3 - h * d[-1], 0.01, 500)[0]) / (2 * h)
_, a, c = perte(th, -3.0, 0.01, 500)
sortie['gradient_ok'] = bool(abs(num - a @ d[:-1] - c * d[-1]) < 1e-6 * abs(num))


def meilleur_rond(bruit, photons=0):
    e = [round(float(regler(t, bruit, photons)[1]), 6) for t in RONDS]
    return RONDS[int(np.argmin(e))]


def rond_net(bruit, photons=0):
    """L’optique d’abord : le rond dont la photo brute, éclaircie, ressemble le plus aux étiquettes d’essai."""
    e = []
    for t in RONDS:
        a = t.mean()
        e.append(round(float(((S * np.abs(1 - M1 @ t / a) ** 2 + variance(t, bruit, photons) / a ** 2) * POIDS).sum()), 9))
    return RONDS[int(np.argmin(e))]


sortie['conception'] = {}
PLAQUES = {}
for nom, b, ph in (('constant', 0.01, 0), ('photons', 0.0, 10000)):
    ens, fin = concevoir(b, ph)
    PLAQUES[nom] = ens
    L = {'separe': rond_net(b, ph), 'plein': PLEIN, 'rond': meilleur_rond(b, ph), 'code': CODE, 'ensemble': ens}
    e = {k: banc(t, b, ph) for k, t in L.items()}
    sortie['conception'][nom] = {k: {'cases': int(L[k].sum()), 'erreur': resume(e[k]), 'dose': ar(regler(L[k], b, ph)[0], 4), 'brute': brute(L[k], b, ph)} for k in L} | {
        'bat_rond': int((e['ensemble'] < e['rond']).sum()), 'bat_separe': int((e['ensemble'] < e['separe']).sum()), 'gain': ar(100 * (1 - (e['ensemble'] / e['rond']).mean()), 0), 'plaque': dessin_masque(ens)}
    dire(nom, json.dumps(sortie['conception'][nom]), fin)
ENS = PLAQUES['constant']

# hors des conditions prévues : autre bruit, autre distance (dose et flou supposés inchangés)
sortie['hors'] = {'bruit': {}, 'distance': {}}
ROND = meilleur_rond(0.01)
for b in BRUITS:
    e = {'rond': banc(meilleur_rond(b), b), 'ensemble': banc(ENS, b)}
    sortie['hors']['bruit'][str(b)] = {k: resume(v) for k, v in e.items()} | {'bat': int((e['ensemble'] < e['rond']).sum())}
for s in (0.8, 0.9, 1.0, 1.1, 1.2):
    sortie['hors']['distance'][str(s)] = {k: resume(banc(t, 0.01, s=s)) for k, t in {'rond': ROND, 'ensemble': ENS}.items()} | {
        'code_03': resume(banc(CODE, 0.003, s=s)), 'plein_03': resume(banc(PLEIN, 0.003, s=s)), 'brute_03': [brute(PLEIN, 0.003, s=s), brute(CODE, 0.003, s=s)]}
# une dose six fois plus forte, plaque codée, bruit 0,3 % : tache 20 % plus petite, puis juste
sortie['hors']['dose_6'] = [ar(rms(restaurer(photos(CODE, 0.003, s=s), CODE, 6 * regler(CODE, 0.003)[0]) - TEST).mean(), 3) for s in (0.8, 1.0)]
# objectif net à 600 mm, étiquette à 500 mm : distance réelle si la tache est 20 % plus petite ou plus grande
sortie['hors']['mm'] = [ar(1 / (1 / 600 + s * (1 / 500 - 1 / 600)), 0) for s in (0.8, 1.2)]
# un objectif réel de 50 mm ouvert à 25 mm : taille d’une case dans la tache, et tache d’Airy de cette case, en µm
zp = 1 / (1 / 50 - 1 / 600)
sortie['diffraction'] = [ar(1000 * 25 / 11 * zp * (1 / 500 - 1 / 600), 0), ar(1000 * 2.44 * 0.00055 * zp / (25 / 11), 0)]
# le sens des barres : une plaque conçue sur des barres verticales seulement, jugée sur les mêmes étiquettes droites puis tournées
def juger(X, H, H0, bruit, dose):
    """Photo prise avec le flou H, restaurée en croyant que le flou est H0."""
    q = dose ** 2 * D2
    q[0, 0] = 1e-12
    return rms(I(H0.conj() * F(I(H * F(X)) + bruit * GRAIN) / (np.abs(H0) ** 2 + q)) - X)


sortie['sens'] = {}
TOURNEES = TEST_DROITES.transpose(0, 2, 1)
for nom, AP in (('un_sens', DROITES), ('deux_sens', APP)):
    S, MOY = spectre(AP), AP.mean()
    SS = S.ravel()[1:]
    DEJA.clear()
    t, q = concevoir(0.01)[0] if nom == 'un_sens' else ENS, meilleur_rond(0.01)
    for cas, X in (('droites', TEST_DROITES), ('tournees', TOURNEES)):
        a, c = (juger(X, M1 @ v, M1 @ v, 0.01, regler(v, 0.01)[0]) for v in (q, t))
        sortie['sens'][f'{nom}-{cas}'] = {'rond': ar(a.mean(), 3), 'plaque': ar(c.mean(), 3), 'ecart': ar(100 * (a - c).mean(), 1), 'bat': int((c < a).sum())}
dire('sens', json.dumps(sortie['sens']))


# la diffraction : objectif de 50 mm ouvert à 25 mm, net à 600 mm, étiquette à 500 mm ; optique de Fresnel, 11 × 11 cases carrées
def ondes(lam, K=n, fin=12, w=25 / 11):
    v, dz = 1 / (1 / 50 - 1 / 600), 1 / 500 - 1 / 600
    nq = max(60, int(100 * w * dz / lam))
    u = ((np.arange(nq) + 0.5) / nq - 0.5) * w + (np.arange(11)[:, None] - 5) * w
    x = ((np.arange(K * fin) + 0.5) / fin - K / 2 - 0.5) * w * v * dz  # un pixel vaut une case
    return np.array([np.exp(-2j * np.pi * np.outer(x, a) / (lam * v)) @ np.exp(1j * np.pi * a * a * dz / lam) for a in u])


CHAMPS = [ondes(lam) for lam in (0.00045, 0.0005, 0.00055, 0.0006, 0.00065)]


def flou_diffracte(t):
    g, h = np.zeros((11, 11)), 0
    g[tuple((CASES[t > 0.5] + 5).T)] = 1
    for a in CHAMPS:
        p = (np.abs(a.T @ (g @ a)) ** 2).reshape(n, 12, n, 12).sum((1, 3))
        h = h + p / p.sum()
    return F(np.fft.ifftshift(h)) / len(CHAMPS) * t.mean()


sortie['avec_diffraction'] = {}
e = {}
for nom, t in (('separe', rond_net(0.01)), ('rond', ROND), ('code', CODE), ('ensemble', ENS)):
    H = flou_diffracte(t)
    u, q = (np.abs(H) ** 2).ravel()[1:], Q
    att = (((SS * q * q + 0.01 ** 2 * u) / (u + q) ** 2) * POIDS.ravel()[1:]).sum(1)
    e[nom] = juger(TEST, H, H, 0.01, DOSES[int(np.argmin(np.round(att, 9)))])
    sortie['avec_diffraction'][nom] = [ar(e[nom].mean(), 3), ar(juger(TEST, H, M1 @ t, 0.01, regler(t, 0.01)[0]).mean(), 3)]  # connue, puis ignorée du calcul
sortie['avec_diffraction']['bat_rond'] = int((e['ensemble'] < e['rond']).sum())
dire('diffraction', sortie['avec_diffraction'])
dire('hors', json.dumps(sortie['hors']))
if COMPLET:
    for g0 in (20, 21, 22):
        dire('autres départs', concevoir(0.01, 0, 4, 400, g0)[1])
    for b, ph in ((0.003, 0), (0.03, 0), (0.1, 0), (0, 1000), (0, 100), (0.01, 1000)):
        t = concevoir(b, ph)[0]
        a, c = banc(t, b, ph), banc(meilleur_rond(b, ph), b, ph)
        dire('conçu pour', b, ph, resume(a, 4), resume(c, 4), int((a < c).sum()), t.sum(), meilleur_rond(b, ph).sum())

# --- 4. Phase -----------------------------------------------------------------------------------------------------------
m = 24
DESSIN = ['777770000000', '777777700000', '770000770000', '770000770000', '770009999000', '770009999900', '555559999900', '555550999000', '550000000000', '550000000000', '333333333333', '333333333333']
OBJET = np.zeros((m, m))
OBJET[6:18, 6:18] = np.array([[int(c) / 10 for c in v] for v in DESSIN])
MOD = np.abs(np.fft.rfft2(OBJET))
retour = lambda Z: np.fft.irfft2(Z, s=(m, m))


def carre(marge):
    s = np.zeros((m, m), bool)
    s[6 - marge:18 + marge, 6 - marge:18 + marge] = True
    return s


def recentrer(z):
    """Erreur relative à l’objet, au décalage et au retournement près."""
    fin, X = np.full(len(z), 9.0), np.fft.rfft2(OBJET)
    for w in (z, z[:, ::-1, ::-1]):
        c = retour(X.conj() * np.fft.rfft2(w)).max((1, 2))
        fin = np.minimum(fin, np.sqrt(np.maximum((w ** 2).sum((1, 2)) + (OBJET ** 2).sum() - 2 * c, 0) / (OBJET ** 2).sum()))
    return fin


def alterner(support, hybride, positif=True, departs=50, tours=300, graine=9):
    """Départs au hasard. À chaque tour on arrondit à 5 décimales : même réponse sur toutes les machines."""
    z = np.random.default_rng([*GRAINE, graine]).random((departs, m, m)) * support
    for h, nombre in ((True, tours - 50), (False, 50)) if hybride else ((False, tours),):
        actifs = np.arange(departs)  # un départ qui ne bouge plus n’est plus calculé
        for _ in range(nombre):
            avant = z[actifs]
            Z = np.fft.rfft2(avant)
            p = retour(MOD * Z / np.maximum(np.abs(Z), 1e-9))
            ok = support & (p >= 0) if positif else support
            z[actifs] = neuf = np.round(np.where(ok, p, avant - 0.9 * p if h else 0.0), 5)
            actifs = actifs[(neuf != avant).any((1, 2))]
            if not len(actifs):
                break
    ecart = np.sqrt(((np.abs(np.fft.rfft2(z)) - MOD) ** 2).sum((1, 2)) / (MOD ** 2).sum())
    return z, ecart, recentrer(z)


sortie['phase'] = {'pixels': int((OBJET > 0).sum()), 'cas': {}}
CAS = [('contour', OBJET > 0, True), ('carre', carre(0), True), ('large', carre(2), True), ('sans_signe', carre(0), False)]
for nom, sup, pos in CAS:
    for h in (False, True) if nom in ('contour', 'carre') else (True,):
        z, e, d = alterner(sup, h, pos)
        sortie['phase']['cas'][f'{nom}-{"hybride" if h else "simple"}'] = {'reussis': int((d < 0.05).sum()), 'petit_ecart': int((e < 0.01).sum()), 'trompeurs': int(((e < 0.01) & (d > 0.1)).sum()), 'pixels': int(sup.sum())}
        if nom == 'sans_signe':
            FAUX = z, e, d
        if nom == 'carre':
            CARRE = {**(globals().get('CARRE') or {}), h: (z, e, d)}
_, e, d = alterner(carre(0), True, False, tours=2000)  # les mêmes 50 départs, plus longtemps
sortie['phase']['sans_signe_2000'] = {'reussis': int((d < 0.05).sum()), 'petit_ecart': int((e < 0.01).sum()), 'trompeurs': int(((e < 0.01) & (d > 0.1)).sum())}
dire('phase', json.dumps(sortie['phase']))
if COMPLET:
    for nom, sup, pos in [*CAS, ('aucun', carre(6), True)]:
        for h in (False, True):
            _, e, d = alterner(sup, h, pos, 500, 300, 19)
            _, e2, d2 = alterner(sup, h, pos, 100, 2000, 20)
            dire(nom, h, '500 départs', (d < 0.05).sum(), ((e < 0.01) & (d > 0.1)).sum(), '| 2 000 tours', (d2 < 0.05).sum(), ((e2 < 0.01) & (d2 > 0.05)).sum())

# --- Dessins : une étiquette hors réglages, très contrastée donc difficile, et les images de la phase -----------------------------------
PLAQUES_VUE = [(8, 8 + 6 * k, 22, 3, 0.1) for k in range(3)] + [(8, 40 + 4 * k, 22, 2, 0.1) for k in range(3)] + [(36, 6, 24, 30, 0.2), (36, 42, 24, 16, 0.45)]
VUE = np.full((n, n), 0.8)
for i, j, h, l, v in PLAQUES_VUE:
    VUE[i:i + h, j:j + l] = v
LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'


def dessin(z, haut=1.0):
    return ''.join(LETTRES[int(k)] for k in np.round(np.clip(z / haut, 0, 1) * 51 + 1e-4).ravel())


def tirage(taille):
    """Bruit normal du simulateur : générateur mulberry32 (graine 2026) et formule de Box et Muller."""
    a, u = 2026, []
    for _ in range(taille):
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF ^ t
        u.append(((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296)
    u = np.array(u).reshape(-1, 2)
    return np.sqrt(-2 * np.log(1 - u[:, :1])) * np.concatenate([np.cos(2 * np.pi * u[:, 1:]), np.sin(2 * np.pi * u[:, 1:])], 1)


BR = tirage(n * n).reshape(n, n)
sortie['simulateur'] = {'tirage': ar(BR[0, :6], 4), 'cas': []}
sortie['dessins'] = {}
for b in BRUITS:
    for k, t in FIXES.items():
        dose = regler(t, b)[0]
        ph = I(M1 @ t * F(VUE)) + b * BR
        x = restaurer(ph, t, dose)
        sortie['simulateur']['cas'].append({'b': b, 'o': k, 'dose': ar(dose, 6), 'photo': ar(100 * rms(ph / t.mean() - VUE), 3), 'erreur': ar(100 * rms(x - VUE), 3)})
        if b in (0.003, 0.03) and k != 'petit':
            sortie['dessins'][f'{k}-{b}'] = dessin(x)
        if b == 0.003:
            sortie['dessins'][f'photo-{k}'] = dessin(ph / t.mean())
for k, t in {'rond': ROND, 'ensemble': ENS}.items():
    x = restaurer(I(M1 @ t * F(VUE)) + 0.01 * BR, t, regler(t, 0.01)[0])
    sortie['dessins'][k] = dessin(x)
    sortie['conception']['constant'][k]['vue'] = ar(100 * rms(x - VUE), 1)
z, e, d = FAUX
k = int(np.flatnonzero((e < 0.01) & (d > 0.1))[0])  # le premier cas trompeur
z2, e2, d2 = CARRE[False]
z3, e3, d3 = CARRE[True]
sortie['dessins'] |= {'trompeur': dessin(z[k]), 'simple': dessin(z2[0]), 'hybride': dessin(z3[0])}
sortie['phase'] |= {'trompeur': [ar(100 * e[k], 1), ar(100 * d[k], 0)], 'premier': [ar(100 * e2[0], 1), ar(100 * d2[0], 0), ar(100 * d3[0], 1)]}
# d’où vient l’erreur du cas trompeur : forces ou phases des ondes, une fois l’image alignée
X, w = np.fft.fft2(OBJET), min((np.roll(q, (i, j), (0, 1)) for q in (z[k], z[k][::-1, ::-1], -z[k], -z[k][::-1, ::-1]) for i in range(m) for j in range(m)), key=lambda v: round(rms(v - OBJET), 6))
W, T = np.fft.fft2(w), np.linalg.norm(X)
sortie['phase']['causes'] = {'image': ar(100 * np.linalg.norm(w - OBJET) / np.linalg.norm(OBJET), 0), 'forces': ar(100 * np.linalg.norm(np.abs(W) - np.abs(X)) / T, 1), 'phases': ar(100 * np.linalg.norm(np.abs(X) * np.exp(1j * np.angle(W)) - X) / T, 0)}
# échanger les phases de deux dessins
i, j = np.mgrid[:n, :n]
ROUE = (np.abs(np.hypot(i - 31.5, j - 31.5) - 16) < 5).astype(float)
ech = I(np.abs(F(ROUE)) * np.exp(1j * np.angle(F(VUE))))
corr = lambda a, b: np.corrcoef(a.ravel(), b.ravel())[0, 1]
sortie['phase']['echange'] = {'phase': ar(corr(ech, VUE), 2), 'module': ar(corr(ech, ROUE), 2)}
sortie['dessins']['echange'] = dessin(ech)
jumeaux = [np.roll(OBJET, (3, -2), (0, 1)), OBJET[::-1, ::-1], -OBJET]
sortie['phase']['memes_mesures'] = bool(max(np.abs(np.abs(np.fft.rfft2(w)) - MOD).max() for w in jumeaux) < 1e-9)
dire('fin')
print(json.dumps(sortie, ensure_ascii=False, separators=(',', ':')))
