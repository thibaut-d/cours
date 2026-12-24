"""Référence de « Transformée de Radon et tomographie » : projections exactes, coupe centrale, rétroprojection filtrée, duel."""
import json
import os
import sys

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')  # plus rapide ici, surtout sur un poste chargé

import numpy as np
from scipy.linalg import lapack, solve
from scipy.sparse import csr_array, identity, kron, vstack

GRAINE = [2026, 82]
CHAIR = 0.2  # atténuation de la chair, en 1/cm ; les erreurs sont données en % de cette valeur
n, pas = 48, 0.2  # cases du détecteur et pixels de l’image, en cm
c = np.round((np.arange(n) - (n - 1) / 2) * pas, 9)
sortie = {}


def ar(v, d=2):
    return [ar(w, d) for w in v] if np.ndim(v) else round(float(v), d) + 0.0


def rms(e, axe=None):
    return np.sqrt(np.mean(np.square(e), axis=axe))


rayon = np.hypot(*np.meshgrid(c, c))
ROND = rayon.ravel() <= 4.8  # seuls pixels vus sous tous les angles : les erreurs se mesurent là, pour toutes les méthodes


def ecart(X, V):
    """Erreur typique de chaque colonne dans le rond, en % de la chair."""
    return 100 / CHAIR * rms((X - V)[ROND], 0)


# --- Objets : ellipse (a, b, demi-axe 1, demi-axe 2, inclinaison, valeur) ou bosse douce (a, b, largeur, valeur) ----------
FRUIT = [(0, 0, 4, 4, 0, 0.2), (-0.6, 0.5, 1.2, 1.2, 0, 0.2), (2.2, -1.2, 0.6, 0.6, 0, -0.2)]  # chair, noyau, trou : trois disques


def droites(objet, phi, s):
    """Intégrales exactes le long des droites a·cos φ + b·sin φ = s."""
    phi, s, t = np.asarray(phi)[:, None], np.asarray(s)[None], 0
    for a, b, *o in objet:
        d = s - a * np.cos(phi) - b * np.sin(phi)
        if len(o) == 2:
            t = t + o[1] * np.sqrt(2 * np.pi) * o[0] * np.exp(-d * d / 2 / o[0] ** 2)
        else:
            q = (o[0] * np.cos(phi - o[2])) ** 2 + (o[1] * np.sin(phi - o[2])) ** 2
            t = t + o[3] * 2 * o[0] * o[1] * np.sqrt(np.maximum(q - d * d, 0)) / q
    return t


def fine(m):
    return (np.arange(n * m) - (n * m - 1) / 2) * pas / m


def valeurs(objet, A, B):
    """Valeur de l’objet sur une grille ; chaque ellipse n’est calculée que dans le carré qui la contient."""
    t = np.zeros(A.shape)
    for a, b, *o in objet:
        if len(o) == 2:
            t += o[1] * np.exp(-((A - a) ** 2 + (B - b) ** 2) / 2 / o[0] ** 2)
            continue
        g = max(o[:2]) + 0.01
        J, I = (np.flatnonzero(np.abs(v) < g) for v in (A[0] - a, B[:, 0] - b))
        ici = slice(I[0], I[-1] + 1), slice(J[0], J[-1] + 1)
        P, Q = A[ici] - a, B[ici] - b
        u, w = P * np.cos(o[2]) + Q * np.sin(o[2]), Q * np.cos(o[2]) - P * np.sin(o[2])
        t[ici] += o[3] * ((u / o[0]) ** 2 + (w / o[1]) ** 2 <= 1)
    return t


def verite(objet, m=5):
    """Valeur moyenne de l’objet dans chaque pixel."""
    f = fine(m)
    return valeurs(objet, *np.meshgrid(f, -f)).reshape(n, m, n, m).mean((1, 3))


def mesurer(objet, phi, photons=0, r=None, m=5):
    """Chaque case compte les photons de 5 rayons ; le logarithme vient après."""
    part = np.exp(-droites(objet, phi, fine(m))).reshape(len(phi), n, m).mean(2)
    if photons:
        part = np.maximum(r.poisson(photons * part), 1) / photons
    return -np.log(part)


def angles(N, etendue=np.pi):
    return np.arange(N) * etendue / N


# --- Rétroprojection filtrée ------------------------------------------------------------------------------------------
def filtre(coupe=None, n=n, pas=pas):
    """Rampe de Kak et Slaney (éq. 61), complétée par des zéros ; `coupe` : cloche nulle à cette part de 1/(2 pas)."""
    k = np.arange(4 * n)
    k = np.where(k > 2 * n, k - 4 * n, k)
    h = np.where(k == 0, 1 / 4, np.where(k % 2, -1 / (np.pi * np.where(k, k, 1)) ** 2, 0)) / pas ** 2
    H = np.real(np.fft.fft(h)) * pas
    if coupe:
        f, fm = np.abs(np.fft.fftfreq(4 * n, pas)), coupe / (2 * pas)
        H = H * np.where(f < fm, 0.5 + 0.5 * np.cos(np.pi * f / fm), 0)
    return H


def filtrer(y, coupe=None, pas=pas):
    m = y.shape[-1]
    return np.real(np.fft.ifft(np.fft.fft(y, 4 * m) * filtre(coupe, m, pas)))[..., :m]


def retro(q, phi, c=c):
    x = 0  # position arrondie : au bord du détecteur, le dernier bit ne doit rien décider
    for ligne, f in zip(q, phi):
        x = x + np.interp(np.round(c * np.cos(f) - c[:, None] * np.sin(f), 9), c, ligne, 0, 0)
    return x * np.pi / len(phi)


def fbp(y, phi, coupe=None):
    return retro(filtrer(y, coupe), phi)


# --- Reconstruction par équations ----------------------------------------------------------------------------------------
def matrice(phi, m=2):
    """Projection de 2 × 2 points par pixel, chacun partagé entre les deux cases voisines."""
    A, f = np.zeros((len(phi) * n, n * n)), fine(m)
    J = np.tile(np.arange(n * m) // m, (n * m, 1))
    col = (J.T * n + J).ravel()
    for i, q in enumerate(phi):
        s = (f * np.cos(q) - f[:, None] * np.sin(q)).ravel() / pas + (n - 1) / 2
        g = np.floor(s).astype(int)
        for d, w in ((0, 1 - s + g), (1, s - g)):
            ok = (g + d >= 0) & (g + d < n)
            np.add.at(A, (i * n + g[ok] + d, col[ok]), w[ok] * pas / m / m)
    return A


d1 = np.diff(np.eye(n), axis=0)
D = csr_array(vstack([kron(identity(n), d1), kron(d1, identity(n))]))  # sauts vers la droite, puis vers le bas
DT = csr_array(D.T)
G = (DT @ D).toarray()


def lisse(AA, AY, beta):
    """Carrés sans contrainte de signe."""
    return solve(AA + beta ** 2 * G, AY, assume_a='pos')


RHO = {12: (0.2, 0.1), 60: (0.5, 0.5)}  # raideurs d’ADMM : sur D·x = z, puis sur x = w
TOURS = {12: (30, 60), 60: (20, 30)}  # tours pour les carrés, puis pour la TV


def inverse(AA, N):
    M = AA + RHO[N][0] * G + RHO[N][1] * np.eye(n * n)
    K = np.tril(lapack.dpotri(lapack.dpotrf(M, lower=1)[0], lower=1)[0])
    return K + np.tril(K, -1).T


def admm(K, AY, N, tours, beta=None, g=None, positif=True):
    """½|y − A x|² + ½β²|D x|² (si beta) ou γ TV(x) (si g), avec x ≥ 0 ; sur-relaxation 1,7."""
    r1, r2 = RHO[N]
    z, w = np.zeros((2 * n * (n - 1), AY.shape[1])), np.zeros_like(AY)
    u, v = z, w
    for _ in range(tours):
        X = K @ (AY + r1 * (DT @ (z - u)) + r2 * (w - v))
        a, b = 1.7 * (D @ X) - 0.7 * z + u, 1.7 * X - 0.7 * w + v
        z = a * r1 / (r1 + beta ** 2) if g is None else np.sign(a) * np.maximum(np.abs(a) - g / r1, 0)
        w = np.maximum(b, 0) if positif else b
        u, v = a - z, b - w
    return w


# --- Trois sortes d’objets inventés ----------------------------------------------------------------------------------------
def noyau(r):
    t = r.uniform(0.4, 0.8)
    return [
        (0, 0, *r.uniform(3.2, 4.2, 2), r.uniform(0, np.pi), 0.2),
        (*r.uniform(-1, 0.2, 2), r.uniform(1, 1.6), r.uniform(0.7, 1.2), r.uniform(0, np.pi), 0.2),
        (*r.uniform(1.3, 1.8, 2), t, t, 0, -0.2),
    ]


def doux(r):
    return [(*r.uniform(-0.4, 0.4, 2), r.uniform(1.2, 1.5), 0.25)] + [(*r.uniform(-1.6, 1.6, 2), r.uniform(0.5, 0.9), r.uniform(-0.1, 0.15)) for _ in range(3)]


def pepins(r):
    q = []
    while len(q) < 40:
        a, b = r.uniform(-3.4, 3.4, 2)
        if a * a + b * b < 3.3 ** 2 and all((a - u) ** 2 + (b - v) ** 2 > 0.56 ** 2 for u, v in q):
            q.append((a, b))
    return [(0, 0, 4, 3.8, 0, 0.2)] + [(a, b, 0.25, 0.25, 0, 0.15) for a, b in q]


SORTES = (noyau, doux, pepins)
TOTAL = 600000  # photons envoyés vers chaque case, tous angles réunis
# Réglages choisis par `--complet`, pour chaque sorte, sur cinq objets témoins dont on connaît la vraie coupe : cloche, β (cm), γ.
REGLAGES = {12: ((1.5, 0.8, 1.2), (0.2, 0.8, 0.2), (0.008, 0.004, 0.004)), 60: ((None, 0.8, None), (0.5, 2, 0.5), (0.04, 0.03, 0.03))}
SANS = {12: ((0.3, 0.8, 0.3), (0.008, 0.004, 0.004)), 60: ((0.6, 2, 0.5), (0.04, 0.03, 0.03))}  # les mêmes, sans imposer x ≥ 0 : β, γ
# Bords doux, 12 angles : de γ = 0,001 à 0,004, l’erreur de la TV ne change que de quelques centièmes ; on garde 0,004, plus rapide à résoudre.
GRILLES = ((None, 2, 1.5, 1.2, 1, 0.8, 0.7, 0.6, 0.5), (0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2, 3), (0.004, 0.008, 0.015, 0.03, 0.04, 0.06, 0.1))


def paquet(N, combien, graine, vus={}):
    r = np.random.default_rng(GRAINE + [graine])
    objets = [f(r) for f in SORTES for _ in range(combien)]
    if graine not in vus:
        vus[graine] = np.array([verite(o).ravel() for o in objets]).T
    b, phi = np.random.default_rng(GRAINE + [graine, N]), angles(N)
    return vus[graine], np.array([mesurer(o, phi, TOTAL // N, b).ravel() for o in objets]).T


def filtre_adouci(Y, phi, coupe):
    return np.array([fbp(y.reshape(-1, n), phi, coupe).ravel() for y in Y.T]).T


def duel(N, V, Y, A, K, plus=None):
    """Erreurs des trois méthodes, toutes avec x ≥ 0 ; `plus` : autres mesures, traitées avec les réglages des objets à noyau."""
    q, phi = V.shape[1] // 3, angles(N)
    co, be, ga = REGLAGES[N]
    AY = A.T @ (Y if plus is None else np.hstack([Y, plus]))
    be, ga = (np.r_[np.repeat(v, q), np.full(AY.shape[1] - 3 * q, v[0])] for v in (be, ga))
    X = np.maximum(np.hstack([filtre_adouci(Y[:, i * q:(i + 1) * q], phi, co[i]) for i in range(3)]), 0)
    C, T = admm(K, AY, N, TOURS[N][0], beta=be), admm(K, AY, N, TOURS[N][1], g=ga)
    return C[:, 3 * q:], T[:, 3 * q:], [ecart(x, V).reshape(3, q) for x in (X, C[:, :3 * q], T[:, :3 * q])]


def dire(*mots):
    print(*mots, file=sys.stderr, flush=True)


def temoins():
    """Choix des réglages, puis tout refait sur 40 objets nouveaux de chaque sorte, avec et sans x ≥ 0 (plusieurs minutes)."""
    for N in (12, 60):
        V, Y = paquet(N, 5, 1)
        A = matrice(angles(N))
        AA, AY = A.T @ A, A.T @ Y
        K = inverse(AA, N)
        essais = (
            ('cloche, x ≥ 0', lambda v: np.maximum(filtre_adouci(Y, angles(N), v), 0), GRILLES[0]),
            ('beta, x ≥ 0', lambda v: admm(K, AY, N, 60, beta=v), GRILLES[1]),
            ('gamma, x ≥ 0', lambda v: admm(K, AY, N, 400, g=v), GRILLES[2]),
            ('beta sans', lambda v: lisse(AA, AY, v), GRILLES[1]),
            ('gamma sans', lambda v: admm(K, AY, N, 400, g=v, positif=False), GRILLES[2]),
        )
        for nom, f, grille in essais:
            e = np.array([ecart(f(v), V).reshape(3, 5).mean(1) for v in grille])
            dire(N, nom, [grille[i] for i in e.argmin(0)], e.min(0).round(2))
        V, Y = paquet(N, 40, 3)
        AY = A.T @ Y
        be, ga = (np.repeat(v, 40) for v in SANS[N])
        e = duel(N, V, Y, A, K)[2]
        e += [ecart(np.hstack([lisse(AA, AY[:, 40 * i:40 * i + 40], SANS[N][0][i]) for i in range(3)]), V).reshape(3, 40)]
        e += [ecart(admm(K, AY, N, TOURS[N][1], g=ga, positif=False), V).reshape(3, 40)]
        for nom, w in zip(('rampe x ≥ 0', 'carres x ≥ 0', 'tv x ≥ 0', 'carres sans', 'tv sans'), e):
            dire(N, nom, 'moyenne', w.mean(1).round(1), 'min', w.min(1).round(1), 'max', w.max(1).round(1))
        for i, j in ((2, 1), (1, 0), (2, 0), (4, 3)):
            dire(N, 'methode', i, 'bat', j, (e[i] < e[j]).sum(1))
        if N == 12:  # crime inverse sur les 16 premiers de chaque sorte : mêmes objets, même bruit
            r = np.random.default_rng(GRAINE + [3])
            objets = [f(r) for f in SORTES for _ in range(40)]
            pur = np.array([mesurer(o, angles(12)).ravel() for o in objets]).T
            triche = A.T @ (A @ V + Y - pur)
            be, ga = (np.repeat(v, 40) for v in REGLAGES[12][1:])
            c = [admm(K, triche, 12, 30, beta=be), admm(K, triche, 12, 100, g=ga)]
            for nom, x, vrai in zip(('carres', 'tv'), c, e[1:3]):
                w = ecart(x, V).reshape(3, 40)
                dire('crime', nom, w.mean(1).round(1), 'au lieu de', vrai.mean(1).round(1), 'flatte', (w < vrai).sum(1), 'sur 40')


def pourcent(X, x0):
    return ar(ecart(np.ravel(X), np.ravel(x0)), 1)


def vue(X):
    """Image en centièmes de la valeur de la chair, zéro hors du rond."""
    return np.round(np.ravel(X) * ROND * 500).astype(int).tolist()


# --- 1. Une ombre par angle ----------------------------------------------------------------------------------------------
sortie['loi'] = {'chair8': ar(np.exp(-1.6), 3), 'couches': [ar(3 * 0.2 + 2 * 0.4 + 3 * 0.2, 2), ar(np.exp(-2), 3)], 'somme_des_parts': ar(np.exp(-0.6) * np.exp(-0.8) * np.exp(-0.6), 3)}
t = (np.arange(8000) + 0.5) / 1000 - 4
sortie['disque'] = [[s, ar(np.sum(0.2 * (s * s + t * t <= 16)) / 1000, 3), ar(0.4 * np.sqrt(16 - s * s), 3)] for s in (0, 1, 2, 3)]
L = np.array([1, 2, 4, 8])
melange = lambda y1, y2: -np.log((np.exp(-y1) + np.exp(-y2)) / 2)
sortie['deux_energies'] = {'apparente': ar(melange(0.2 * L, 0.4 * L) / L, 3)}
D4 = [(0, 0, 4, 4, 0, 1)]
corde = droites(D4, angles(60), c)
durci = fbp(melange(0.2 * corde, 0.4 * corde), angles(60))
sortie['deux_energies']['image'] = [ar(durci[rayon < 1].mean(), 3), ar(durci[(rayon > 3) & (rayon < 3.4)].mean(), 3)]
une = fbp(0.3 * corde, angles(60))
sortie['deux_energies']['une_seule'] = [ar(une[rayon < 1].mean(), 3), ar(une[(rayon > 3) & (rayon < 3.4)].mean(), 3)]

# --- 2. Le sinogramme ------------------------------------------------------------------------------------------------------
deg = np.pi / 180
sortie['trou'] = {'s': ar([2.2 * np.cos(q * deg) - 1.2 * np.sin(q * deg) for q in (0, 45, 90, 135, 180)]), 'rayon': ar(np.hypot(2.2, 1.2)), 'zero': ar(np.arctan2(2.2, 1.2) / deg, 1)}
opp = droites(FRUIT, np.arange(4) * 0.7, c) - droites(FRUIT, np.arange(4) * 0.7 + np.pi, -c)
sortie['demi_tour_ok'] = bool(np.abs(opp).max() < 1e-9)
sortie['y_max'] = ar(droites(FRUIT, angles(180), c).max())
r = np.random.default_rng(GRAINE + [5])
k = r.poisson(10000 * np.exp(-1.6), 100000)
k5 = np.arange(1, 60)
p5 = np.exp(-5 + k5 * np.log(5) - np.cumsum(np.log(k5)))
biais = np.exp(-5) * np.log(5) - np.sum(p5 * np.log(k5 / 5))  # 5 photons attendus, 0 remplacé par 1
sortie['photons'] = {'biais5': ar(biais), 'moyenne': ar(10000 * np.exp(-1.6), 0), 'ecart_type': ar(np.sqrt(10000 * np.exp(-1.6)), 0), 'relatif': ar(np.exp(0.8) / 100, 3), 'tirages': ar(np.std(-np.log(k / 10000)), 3)}

# --- 3. La coupe centrale ---------------------------------------------------------------------------------------------------
f2, q = (np.arange(960) - 479.5) / 100, 40 * deg
image = valeurs(FRUIT, *np.meshgrid(f2, f2))  # points de 0,01 cm ; b croît avec la ligne
s = (np.arange(9600) - 4799.5) / 1000
yq = droites(FRUIT, [q], s)[0]
coupe = []
for f in (0, 0.1, 0.25, 0.5):
    Y1 = np.sum(yq * np.exp(-2j * np.pi * f * s)) / 1000
    X2 = np.exp(-2j * np.pi * f * np.sin(q) * f2) @ image @ np.exp(-2j * np.pi * f * np.cos(q) * f2) / 1e4
    coupe.append([f, ar(abs(Y1), 3), ar(abs(X2), 3), bool(abs(Y1 - X2) < 0.003)])
sortie['coupe'] = coupe
# Faute exécutée : l’angle opposé (signe de b oublié) ne redonne pas la même valeur.
f = 0.25
sortie['coupe_fausse'] = ar(abs(np.exp(2j * np.pi * f * np.sin(q) * f2) @ image @ np.exp(-2j * np.pi * f * np.cos(q) * f2)) / 1e4, 3)

# --- 4. Rétroprojeter et filtrer ---------------------------------------------------------------------------------------------
x0, phi60, phi12 = verite(FRUIT), angles(60), angles(12)
y60, y12 = mesurer(FRUIT, phi60), mesurer(FRUIT, phi12)
simple = retro(y60, phi60)
echelle = np.sum((simple * x0).ravel()[ROND]) / np.sum(simple.ravel()[ROND] ** 2)
sortie['simple'] = {'trou_reste': ar(1 - simple[29, 34] / simple[29, 14], 2), 'echelle': ar(echelle, 3), 'erreur': pourcent(simple * echelle, x0)}
bille = [(0, 0, 0.3, 0.3, 0, 1)]
yb = droites(bille, angles(720), fine(5)).reshape(720, n, 5).mean(2)
u = [sum(np.interp(d * np.cos(q), c, l, 0, 0) for q, l in zip(angles(720), yb)) * np.pi / 720 for d in (1, 2, 4)]
sortie['flou_bille'] = {'calcul': ar(u), 'aire_sur_r': ar(np.pi * 0.09 / np.array([1, 2, 4]))}
fx = fbp(y60, phi60)
sortie['fbp'] = {'sans_bruit': pourcent(fx, x0), 'plein_noyau': ar(fx[21, 20], 3), 'pleine_chair': ar(fx[12, 34], 3), 'plein_trou': ar(fx[29, 34], 3), 'vrai': ar([x0[21, 20], x0[12, 34], x0[29, 34]], 3)}
r = np.random.default_rng(GRAINE)
b60, b12 = mesurer(FRUIT, phi60, 10000, r), mesurer(FRUIT, phi12, 50000, r)
cloche = []
for photons in (10000, 500):  # moyenne de 20 tirages
    ys = [mesurer(FRUIT, phi60, photons, r) for _ in range(20)]
    cloche.append([ar(np.mean([ecart(fbp(y, phi60, co).ravel(), x0.ravel()) for y in ys]), 1) for co in (None, 1)])
sortie['bruit'] = {'image': pourcent(fbp(b60, phi60), x0), 'forte': cloche[0], 'faible': cloche[1]}
un = c[30] * np.cos(phi60) - c[24] * np.sin(phi60)
essais = [mesurer(FRUIT, phi60, 500, r) - y60 for _ in range(200)]
essais = np.array([[np.mean([np.interp(d, c, l) for d, l in zip(un, filtrer(y, co))]) * np.pi for co in (None, 1)] for y in essais])
sortie['bruit']['ecart_types'] = ar(100 / CHAIR * essais.std(0), 0)

# Défauts, un par un, sans bruit : même filtre, 60 angles.
V60 = {}
anneau = y60.copy()
anneau[:, 33] += 0.1
V60['anneau'] = fbp(anneau, phi60)
ici = (rayon > 1.75) & (rayon < 2.05)
haut = np.repeat((c < 0)[:, None], n, 1)  # lignes du haut : b > 0
tour = np.zeros((120, n))
tour[:, 33] = 0.1
tour = fbp(tour, np.arange(120) * np.pi / 60)
e = (V60['anneau'] - fx) * 500
d = np.array([np.mean(np.abs(e[(rayon > a - 0.1) & (rayon <= a + 0.1)])) for a in np.arange(0.3, 4.6, 0.2)])
sortie['anneau'] = {'s': ar(c[33], 1), 'rayon': ar(np.arange(0.3, 4.6, 0.2)[d.argmax()], 1)}
sortie['anneau'] |= {'demi_tour': ar([e[ici & haut].mean() / 500, e[ici & ~haut].mean() / 500]), 'tour_complet': ar([tour[ici & haut].mean(), tour[ici & ~haut].mean()])}
bouge = [(a + 0.6, *o) for a, *o in FRUIT]
V60['bouge'] = fbp(np.vstack([y60[:30], mesurer(bouge, phi60[30:])]), phi60)
sortie['bouge'] = pourcent(V60['bouge'], x0)
# Deux billes très absorbantes dans la chair : presque aucun photon ne traverse les deux à la fois.
metal = [FRUIT[0], (-2, 0, 0.5, 0.5, 0, 8), (2, 0, 0.5, 0.5, 0, 8)]
r = np.random.default_rng(GRAINE + [6])
xm = verite(metal)
V60['metal'] = fbp(mesurer(metal, phi60, 10000, r), phi60)
parfait = fbp(-np.log(np.exp(-droites(metal, phi60, c))), phi60)
entre = slice(22, 26), slice(21, 27)
sortie['metal'] = {'photons': ar(10000 * np.exp(-8 * 0.2 - 2 * 8), 4), 'entre': ar(V60['metal'][entre].mean(), 2), 'entre_parfait': ar(parfait[entre].mean(), 2), 'vrai': 0.2}
# Il manque les angles de 60° à 120° : les bords du haut et du bas, vus par ces rayons seulement, s’effacent.
larges = np.r_[angles(60)[:20], angles(60)[40:]]
manque = retro(filtrer(droites(FRUIT, larges, c)), larges) * len(larges) / 60
V60['manque'] = manque
bord = lambda x, h: ar((x[24, 6:10].mean() - x[24, 0:3].mean()) if h else (x[8:12, 24].mean() - x[0:4, 24].mean()), 2)
sortie['manque'] = {'cote': [bord(fx, True), bord(manque, True)], 'haut': [bord(fx, False), bord(manque, False)], 'droite': bord(manque[:, ::-1], True), 'bas': bord(manque[::-1], False), 'noyau': ar(manque[21, 20]), 'erreur': pourcent(manque, x0)}

# --- 5. Peu d’angles ---------------------------------------------------------------------------------------------------------
sortie['regle'] = {'fruit': ar(np.pi * 4 / 0.2, 1), 'erreurs': {N: pourcent(fbp(mesurer(FRUIT, angles(N)), angles(N)), x0) for N in (12, 30, 60, 120, 240)}}
# Avec 12 angles, le même calcul traite aussi notre fruit et le crime inverse : mesures fabriquées avec la matrice, même bruit.
r = np.random.default_rng(GRAINE + [2])
sans_bruit = np.array([mesurer(noyau(r), phi12).ravel() for _ in range(8)]).T
resultats = {}
for N in (12, 60):
    A = matrice(angles(N))
    AA = A.T @ A
    K = inverse(AA, N)
    V, Y = paquet(N, 8, 2)
    if N == 12:
        triche = A @ x0.ravel()
        plus = np.column_stack([b12.ravel(), triche + (b12 - y12).ravel(), A @ V[:, :8] + Y[:, :8] - sans_bruit])
    carres, autres, e = duel(N, V, Y, A, K, plus if N == 12 else None)
    if N == 12:
        V12 = {'filtre': np.maximum(fbp(b12, phi12, 1.5), 0), 'carres': carres[:, 0], 'tv': autres[:, 0]}
        crime = {'carres': [pourcent(v, x0) for v in carres.T[1::-1]], 'tv': [pourcent(v, x0) for v in autres.T[1::-1]]}
        huit = [ecart(autres[:, 2:], V[:, :8]), e[2][0]]
        huit_carres = [ecart(carres[:, 2:], V[:, :8]), e[1][0]]
    resultats[N] = {
        nom: {'moyenne': ar(w.mean(1), 1), 'min': ar(w.min(1), 1), 'max': ar(w.max(1), 1)} for nom, w in zip(('filtre', 'carres', 'tv'), e)
    } | {'tv_bat_carres': (e[2] < e[1]).sum(1).tolist(), 'carres_bat_filtre': (e[1] < e[0]).sum(1).tolist(), 'tv_bat_filtre': (e[2] < e[0]).sum(1).tolist()}
sortie['duel'] = resultats
sortie['fruit12'] = {k: pourcent(v, x0) for k, v in V12.items()} | {'filtre60': pourcent(np.maximum(fbp(b60, phi60), 0), x0), 'mesures': 12 * n, 'pixels': n * n}
sortie['crime'] = {
    'huit': [ar(np.mean(e), 1) for e in huit], 'trop_beau': int(np.sum(huit[0] < huit[1])), 'huit_carres': [ar(np.mean(e), 1) for e in huit_carres], 'carres_flattes': int(np.sum(huit_carres[0] < huit_carres[1])),
    'ecart_modele': ar(rms(y12.ravel() - triche), 3), 'bruit': ar(rms(b12 - y12), 3),
} | crime
sortie['vues'] = {k: vue(v) for k, v in (V60 | V12 | {'vrai': x0, 'simple': simple * echelle, 'fbp60': fbp(b60, phi60)}).items()}

# --- Le simulateur : une bille au centre, 64 cases de 0,15 cm -------------------------------------------------------------------
c64 = np.round((np.arange(64) - 31.5) * 0.15, 9)
sim = []
for N in (6, 12, 24, 48):
    yb = droites(bille, angles(N), c64)
    for genre, q in enumerate((yb, filtrer(yb, None, 0.15), filtrer(yb, 1, 0.15))):
        x = retro(q, angles(N), c64)
        x = x / x.max()
        loin = np.hypot(*np.meshgrid(c64, c64)) > 0.6
        faux, faux5 = (loin & (np.abs(x) > v) for v in (0.03, 0.05))
        sim.append({
            'N': N, 'filtre': genre, 'faux': int(faux.sum()), 'sur': int(loin.sum()), 'net': ar(np.hypot(*np.meshgrid(c64, c64))[faux].min(), 2) if faux.any() else None,
            'net5': ar(np.hypot(*np.meshgrid(c64, c64))[faux5].min(), 1) if faux5.any() else None,
            'fort': ar(np.abs(x[loin]).max(), 3), 'ligne': ar(x[31, ::4], 4),
        })
sortie['simulateur'] = sim

if __name__ == '__main__':
    if '--complet' in sys.argv:
        temoins()
    print(json.dumps(sortie, ensure_ascii=False))
