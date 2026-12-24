"""Référence de « Déconvolution et restauration d’images » : division, Wiener, Richardson-Lucy, duel, détail inventé.
`--complet` ajoute des séries longues sur la sortie d’erreur, sans changer le JSON."""
import json
import math
import os
import sys

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')

import numpy as np

GRAINE = [2026, 81]
COMPLET = '--complet' in sys.argv
n = 64
g = np.arange(n)
sortie = {}


def ar(v, d=0):
    return [ar(w, d) for w in v] if np.ndim(v) else round(float(v), d) + 0.0


def rms(e):
    return np.sqrt(np.mean(np.square(e), axis=(-2, -1)))


def F(x):
    return np.fft.rfft2(x)


def I(X):
    return np.fft.irfft2(X)


def gain(s, m=n):
    d = np.minimum(np.arange(m), m - np.arange(m))
    h = np.exp(-d ** 2 / (2 * s * s)) if s else (d == 0) * 1.0
    a = np.fft.fft(h / h.sum()).real
    return np.outer(a, a)[:, :m // 2 + 1]


def carres(m=n):
    f = 4 * np.sin(np.pi * np.arange(m) / m) ** 2
    return f[:, None] + f[:m // 2 + 1]


H, D2 = gain(2), carres()
# Les longues séries passent par la base réelle de Fourier (cosinus et sinus) : mêmes filtres, plus vite qu’avec la FFT.
ordre = (g + 1) // 2
BASE = np.sqrt(2 / n) * np.where(g[:, None] % 2 == 1, np.cos(2 * np.pi * ordre[:, None] * g / n), np.sin(2 * np.pi * ordre[:, None] * g / n))
BASE[0], BASE[-1] = 1 / np.sqrt(n), np.where(g % 2, -1, 1) / np.sqrt(n)


def aller(x):
    return BASE @ (x @ BASE.T)


def retour(X):
    return BASE.T @ (X @ BASE)


def reel(f):
    """Filtre pair, donné sur les fréquences de rfft2, rangé dans l’ordre de la base réelle."""
    return f[..., ordre[:, None], ordre]


def mire():
    x = np.full((n, n), 50.0)
    for i, c, l in ((9, 9, 4), (9, 37, 3), (35, 9, 2), (35, 25, 1)):
        for k in range(3):
            x[i:i + 20, c + 2 * k * l:c + 2 * k * l + l] = 300
    return x


def tirer(r, moyennes, *taille):
    """Photons comptés. L’arrondi rend le tirage insensible au dernier bit de la FFT (l’algorithme change à 10 photons)."""
    return r.poisson(np.round(np.maximum(moyennes, 0), 6), *taille).astype(float)


def creux_mire(z):
    """Part du creux entre les traits qui reste, en %, pour les traits de 4, 3, 2 et 1 pixels."""
    s = []
    for i, c, l in ((9, 9, 4), (9, 37, 3), (35, 9, 2), (35, 25, 1)):
        p = z[i + 3:i + 17, c:c + 5 * l].mean(0).reshape(5, l).mean(1)
        s.append((p[::2].mean() - p[1::2].mean()) / 2.5)
    return s


def tikhonov(y, b, H=H, D2=D2):
    return I(H * F(y) / (H * H + b * b * D2))


def tikhonov_regle(y, H=H):
    """Dose β dont l’écart typique à la photo vaut le bruit, √(moyenne de la photo)."""
    c, Y, R2, R = np.sqrt(y.mean((-2, -1))), aller(y), reel(H * H), reel(D2)
    bas, haut = np.full(len(y), 1e-3), np.full(len(y), 10.0)
    for _ in range(14):
        m = np.sqrt(bas * haut)
        petit = rms(R2 / (R2 + (m * m)[:, None, None] * R) * Y - Y) < c  # la base est orthonormée : l’écart s’y lit tel quel
        bas, haut = np.where(petit, m, bas), np.where(petit, haut, m)
    return tikhonov(y, bas[:, None, None], H), bas


FLOU = BASE.T @ (gain(2)[ordre, 0][:, None] * BASE)  # la tache de σ = 2 pixels, en matrice, pour une direction


def lucy(y, tours, regle=True, x=None):
    """Richardson-Lucy, flou σ = 2. Avec `regle`, chaque image s’arrête quand son écart atteint le bruit."""
    c = np.sqrt(y.mean((-2, -1)))
    z = np.broadcast_to(y.mean((-2, -1), keepdims=True), y.shape).copy()
    a, fin, garde, suivi = FLOU @ (z @ FLOU), np.zeros(len(y), int), z.copy(), []
    for t in range(1, tours + 1):
        z = z * (FLOU @ (y / np.maximum(a, 1e-9) @ FLOU))
        a = FLOU @ (z @ FLOU)
        e = rms(a - y) / c
        stop = (fin == 0) & (e <= 1)
        fin[stop], garde[stop] = t, z[stop]
        if x is not None:
            suivi.append((rms(z - x), e))
        if regle and x is None and fin.all():
            break
    if regle:
        z = np.where((fin > 0)[:, None, None], garde, z)
    return z, fin, suivi


def sauts(x):
    """Différence avec le pixel suivant, à droite puis en bas, en boucle."""
    return np.concatenate((x[..., 1:], x[..., :1]), -1) - x, np.concatenate((x[..., 1:, :], x[..., :1, :]), -2) - x


def sauts_t(a, b):
    """Transposée de `sauts`."""
    return np.concatenate((a[..., -1:], a[..., :-1]), -1) - a + np.concatenate((b[..., -1:, :], b[..., :-1, :]), -2) - b


def variation_totale(y, H=H, tours=250, dose=None, rho=0.1, vite=20):
    """ADMM relaxé pour ½|y − A x|² + γ TV(x). Sans `dose`, γ est ajusté tous les dix tours pour que l’écart typique vaille le bruit."""
    c, HR, Y = np.sqrt(y.mean((-2, -1))), reel(H), aller(y)
    K = 1 / (HR * HR + rho * reel(D2))
    KY, KR = K * HR * Y, rho * K
    gam = np.full((len(y), 1, 1), 4.0) if dose is None else np.ones((len(y), 1, 1)) * dose
    zx = np.zeros_like(y)
    zy, ux, uy = zx.copy(), zx.copy(), zx.copy()
    for t in range(1, tours + 1):
        X = KY + KR * aller(sauts_t(zx - ux, zy - uy))
        x = retour(X)
        dx, dy = sauts(x)
        ux, uy, s = ux + 1.7 * dx - 0.7 * zx, uy + 1.7 * dy - 0.7 * zy, gam / rho
        zx, zy = ux - np.clip(ux, -s, s), uy - np.clip(uy, -s, s)
        ux, uy = ux - zx, uy - zy
        if dose is None and t % 10 == 0 and t < tours:
            f = np.clip((c / rms(HR * X - Y)) ** (4 if t < 100 else vite), 0.6, 1.7)[:, None, None]
            gam, ux, uy = gam * f, ux * f, uy * f
    return x, gam[:, 0, 0]


LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'


def dessin(z, haut=330):
    """Image en 52 niveaux, une lettre par pixel, pour les schémas."""
    return ''.join(LETTRES[int(k)] for k in np.round(np.clip(z / haut, 0, 1) * 51).ravel())


# --- 1. La mire, le flou, les photons ----------------------------------------------------------------------------
x = mire()
net = I(H * F(x))
y = tirer(np.random.default_rng(GRAINE), net)
bruit = np.sqrt(y.mean())
onde = lambda p, s: np.exp(-2 * (np.pi * s / p) ** 2)
sortie['photo'] = {
    'moyenne': ar(y.mean(), 1), 'bruit': ar(bruit, 1), 'bruit_vrai': ar(rms(y - net), 1), 'erreur': ar(rms(y - x), 1), 'sans_bruit': ar(rms(net - x), 1),
    'creux': ar(creux_mire(y)), 'sommet': ar(100 / np.sum(np.exp(-np.arange(-8, 9) ** 2 / 8)) ** 2, 1),
    'reste': {str(p): ar(100 * onde(p, 2), 2) for p in (16, 8, 6, 4)},
}
# --- 2. Diviser ---------------------------------------------------------------------------------------------------
h1 = gain(1)
n1 = I(h1 * F(x))
b1 = tirer(np.random.default_rng(GRAINE), n1)
sortie['diviser'] = {
    'plus_petit': ar(h1.min(), 4), 'exacte_ok': bool(rms(I(F(n1) / h1) - x) < 1e-6), 'entiers': ar(rms(I(F(np.round(n1)) / h1) - x)),
    'bruit': ar(rms(I(F(b1) / h1) - x)), 'photo': ar(rms(b1 - x)), 'flou2_sans_bruit_ratee': bool(rms(I(F(net) / H) - x) > 1),
}
k = np.zeros(n)
k[:8] = 1 / 8
K = np.abs(np.fft.fft(k))
sortie['bouge'] = {'gain': ar(K[:33], 4), 'nuls': [int(v) for v in np.flatnonzero(K[:33] < 1e-12)],
                   'rayures': bool(np.abs(np.fft.ifft(np.fft.fft(k) * np.fft.fft(100 * np.cos(2 * np.pi * g / 8)))).max() < 1e-9)}

# --- 3. Wiener et Tikhonov -----------------------------------------------------------------------------------------
fr = np.hypot(np.fft.fftfreq(n)[:, None], np.arange(n // 2 + 1) / n)
Y0 = F(y - y.mean())
puissance = lambda v: np.abs(F(v - v.mean())) ** 2 / n ** 2


def wiener(S):
    return I(H * Y0 / (H * H + y.mean() / np.maximum(S, 1e-9))) + y.mean()


def autre(r):
    z = np.full((n, n), 50.0)
    for _ in range(5):
        l, (i, j), v = r.integers(2, 6), r.integers(9, 30, 2), r.uniform(100, 300)
        for q in range(3):
            z[i:i + 20, j + 2 * q * l:j + 2 * q * l + l] = v
    return z


r = np.random.default_rng(GRAINE + [5])
spectres = {'vrai': puissance(x), 'autres': np.mean([puissance(autre(r)) for _ in range(200)], 0), 'plat': np.full_like(fr, 100.0 ** 2)}
sortie['wiener'] = {k_: {'erreur': ar(rms(wiener(S) - x)), 'creux': ar(creux_mire(wiener(S)))} for k_, S in spectres.items()}
sortie['wiener']['plat_beta'] = ar(bruit / 100, 2)
sortie['wiener']['meme_que_tikhonov'] = bool(np.abs(wiener(spectres['plat']) - I(H * Y0 / (H * H + y.mean() / 100 ** 2)) - y.mean()).max() < 1e-9)
z, b = tikhonov_regle(y[None])
sortie['regle'] = {'beta': ar(b[0], 2), 'erreur': ar(rms(z[0] - x)), 'creux': ar(creux_mire(z[0]))}
sortie['doses'] = {str(b): {'ecart': ar(rms(I(H * F(tikhonov(y, b))) - y) / bruit, 2), 'erreur': ar(rms(tikhonov(y, b) - x)), 'creux': ar(creux_mire(tikhonov(y, b)))}
                   for b in (0.01, 0.05, 0.15, 0.5)}

# Un vrai bord : la scène dépasse du cadre, le flou va chercher la lumière du dehors.
m = np.arange(96)
X = 50 + np.outer(2.0 * m, np.ones(96))
X[(m[:, None] - 20) ** 2 + (m - 20) ** 2 <= 100] = 300
X[60:, 14:34], X[30:50, 70:] = 280, 20
B = np.exp(-(m[:, None] - m) ** 2 / 8.0)
B /= B.sum(1, keepdims=True)
c = slice(16, 80)
xb = X[c, c]
r = np.random.default_rng(GRAINE + [6])
yb = tirer(r, (B @ X @ B.T)[c, c], (10, n, n))
bande = np.ones((n, n), bool)
bande[8:-8, 8:-8] = False
G2 = gain(2, 128)
zf = tikhonov(yb, 0.15)
zm = tikhonov(np.pad(yb, ((0, 0), (32, 32), (32, 32)), mode='symmetric'), 0.15, G2, carres(128))[:, 32:96, 32:96]
q = lambda z, ou: ar(np.sqrt(np.mean((z - xb)[:, ou] ** 2)))
sortie['bords'] = {k_: {'bande': q(v, bande), 'coeur': q(v, ~bande)} for k_, v in (('photo', yb), ('fft', zf), ('miroir', zm))}

# Crime inverse : la scène floutée sur une grille quatre fois plus fine, puis additionnée par pixel.
fin = np.kron(x, np.ones((4, 4)))
fl = I(gain(8, 256) * F(fin)).reshape(n, 4, n, 4).mean((1, 3))
r = np.random.default_rng(GRAINE + [7])
yy = tirer(r, np.stack([net, fl])[:, None], (2, 10, n, n))
zz = [tikhonov_regle(v)[0] for v in yy]
sortie['crime'] = {k_: [ar(rms(v - x).mean(), 1), ar(np.mean([creux_mire(w)[1] for w in v]))] for k_, v in zip(('meme', 'fin'), zz)}

# Largeur de flou fausse.
r = np.random.default_rng(GRAINE + [8])
y10 = tirer(r, net, (10, n, n))
c10 = np.sqrt(y10.mean((-2, -1)))
faux = {}
for s in (1.6, 2, 2.4):
    Hs = gain(s)
    z = tikhonov(y10, 0.15, Hs)
    faux[str(s)] = {'erreur': ar(rms(z - x).mean()), 'creux': ar(np.mean([creux_mire(v) for v in z], 0)), 'min': ar(z.min((-2, -1)).mean()), 'max': ar(z.max((-2, -1)).mean()),
                    'ecart': ar((rms(I(Hs * F(z)) - y10) / c10).mean(), 2)}
sortie['faux'] = faux

# --- 4. Photons -----------------------------------------------------------------------------------------------------
z, fin_, suivi = lucy(y[None], 1000, x=x)
err, eca = np.array(suivi)[:, 0, 0], np.array(suivi)[:, 1, 0]
arret = int(fin_[0])
zl = lucy(y[None], 1000, regle=False)[0][0]
tours = [1, 2, 3, 5, 7, 10, 15, 20, 30, 40, 50, 70, 100, 150, 200, 300, 500, 700, 1000]
sortie['lucy'] = {
    'arret': arret, 'erreur': ar(err[arret - 1]), 'creux': ar(creux_mire(z[0])), 'meilleur': ar(err.min()), 'meilleur_tour_dizaine': int(round(int(np.argmin(err)) + 1, -1)),
    'tours': tours, 'erreurs': ar(err[np.array(tours) - 1], 1), 'ecarts': ar(eca[np.array(tours) - 1], 2), 'creux_1000': ar(creux_mire(zl)),
    'somme': bool(abs(z[0].sum() / y.sum() - 1) < 1e-9), 'min': bool(z.min() > 0),
}

# Cent photos de la même mire : ce qui change d’un tirage à l’autre.
r = np.random.default_rng(GRAINE + [13])
Y = tirer(r, net, (100, n, n))
bilan = lambda z: {'erreur': [ar(rms(z - x).mean(), 1), ar(rms(z - x).std(), 1)], 'creux': [[ar(np.mean(c_), 1), ar(np.std(c_), 1)] for c_ in np.array([creux_mire(v) for v in z]).T]}
zl_, arrets, _ = lucy(Y, 200)
suivi = np.array([e for e, _ in lucy(Y[:20], 130, x=x)[2]])
sortie['cent'] = {
    'photo': bilan(Y), 'tikhonov': bilan(tikhonov_regle(Y)[0]), 'lucy': bilan(zl_), 'dose_0.05': bilan(tikhonov(Y, 0.05)), 'dose_0.15': bilan(tikhonov(Y, 0.15)),
    'arret': [int(arrets.min()), ar(np.median(arrets)), int(arrets.max())], 'meilleur': [int(v) for v in (suivi.argmin(0).min() + 1, np.median(suivi.argmin(0)) + 1, suivi.argmin(0).max() + 1)],
    'plafond_150': {'part': ar(100 * np.mean(Y > 150)), 'photo': ar(rms(np.minimum(Y, 150) - x).mean(), 1), 'restauree': bilan(tikhonov(np.minimum(Y, 150), 0.15))},
}


def bord(x, b):
    o = np.full((n, n), float(b))
    o[9:-9, 9:-9] = x[9:-9, 9:-9]
    return o


def plaques(r):
    x = np.full((n, n), 50.0)
    for _ in range(3):
        (a, b), (h, l) = r.integers(9, 40, 2), r.integers(8, 20, 2)
        x[a:a + h, b:b + l] = r.uniform(80, 300)
    a, b = r.uniform(16, 48, 2)
    x[(g[:, None] - a) ** 2 + (g - b) ** 2 < r.uniform(4, 8) ** 2] = r.uniform(80, 300)
    x[22:42, 24:41] = 50
    x[25:39, 28:31] = x[25:39, 34:37] = 300
    return np.round(bord(x, 50), 6)


def etoiles(r):
    x = np.full((n, n), 10.0)
    i, j = r.integers(10, 54, (2, 25))
    x[i, j] += r.uniform(500, 6000, 25)
    x[24:41, 22:43] = 10
    x[32, 29] = x[32, 35] = 3000
    return bord(x, 10)


def nuages(r):
    x = np.full((n, n), 100.0)
    for _ in range(5):
        (a, b), w = r.uniform(16, 48, 2), r.uniform(5, 9)
        x += r.uniform(-30, 90) * np.exp(-((g[:, None] - a) ** 2 + (g - b) ** 2) / 2 / w ** 2)
    e = np.exp(-((g[:, None] - 32) ** 2 + (g - 32) ** 2) / 72)
    x -= 80 * e * np.cos(2 * np.pi * (g - 32) / 6)
    f = np.clip(np.minimum(g, 63 - g) - 6, 0, 6) / 6
    f = f * f * (3 - 2 * f)
    return np.round(np.maximum(100 + (x - 100) * np.outer(f, f), 5), 6)


LIGNES = {'plaques': slice(26, 38), 'etoiles': slice(32, 33), 'nuages': slice(28, 37)}


def creux(z, nom):
    """Creux entre deux détails voisins, aux colonnes 29 et 35, avec 32 au milieu."""
    p = z[:, LIGNES[nom]].mean(1)
    return (p[:, 29] + p[:, 35]) / 2 - p[:, 32]


# Flou inconnu : « rien n’est flou » explique la photo, et coûte moins de variation totale.
def tv(x):
    return (np.abs(np.roll(x, -1, -1) - x) + np.abs(np.roll(x, -1, -2) - x)).sum((-2, -1))


r = np.random.default_rng(GRAINE + [9])
S = np.array([x] + [f(r) for f in (plaques, etoiles, nuages) for _ in range(3)])
ya = tirer(r, I(H * F(S)))
LARGEURS = [0, 1, 1.5, 2, 2.5, 3]
cout = []
for s in LARGEURS:
    Hs = gain(s)
    z = variation_totale(ya, Hs, 100, 1.5)[0]
    cout.append(((I(Hs * F(z)) - ya) ** 2).sum((-2, -1)) / 2 + 1.5 * tv(z))
cout = np.array(cout)
if COMPLET:
    for dose in (0.05, 0.2, 0.5, 1.5, 4, 10):
        essais = [(s, variation_totale(ya, gain(s), 1000, dose, 0.1 * max(dose, 0.5))[0]) for s in LARGEURS]
        total = np.array([((I(gain(s) * F(z)) - ya) ** 2).sum((-2, -1)) / 2 + dose * tv(z) for s, z in essais])
        print('aveugle, γ', dose, 'largeur au total le plus bas, 10 images :', [LARGEURS[k_] for k_ in np.argmin(total, 0)], file=sys.stderr)
# Toutes les images possibles à la fois : la photo est un tirage normal de variance |H|²·S + bruit, avec S en 1/|D|².
R = np.where(D2 > 0, D2, 1)
poids = np.full(D2.shape, 2.0)
poids[:, [0, -1]] = 1
poids[0, 0] = 0
FINES = np.arange(0, 4.01, 0.25)
A2 = np.geomspace(1e1, 1e6, 40)[:, None, None]
P = np.abs(F(ya)) ** 2 / n ** 2
note = np.zeros((len(ya), len(FINES)))
for i, (p, w) in enumerate(zip(P, ya)):
    for j, s in enumerate(FINES):
        V = gain(s) ** 2 * A2 / R + w.mean()
        note[i, j] = (poids * (np.log(V) + p / V)).sum((-2, -1)).min() / 2
large = FINES[np.argmin(note, 1)]
sortie['aveugle'] = {
    'largeurs': LARGEURS, 'cout_mire': ar((cout[:, 0] - cout[0, 0]) / 1000), 'rien_nest_flou': int(np.sum(np.argmin(cout, 0) == 0)), 'sur': len(ya),
    'toutes': {'mire': float(large[0]), 'plaques': large[1:4].tolist(), 'etoiles': large[4:7].tolist(), 'nuages': large[7:].tolist()},
}
# Mesurer le flou sur un point isolé : 3 000 photons, fond de 10.
r = np.random.default_rng(GRAINE + [10])
t = np.arange(-8, 9)
modele = np.array([10 + 3000 * np.outer(v, v) for s in np.arange(1.5, 2.501, 0.01) for v in [np.exp(-t ** 2 / (2 * s * s)) / np.exp(-t ** 2 / (2 * s * s)).sum()]])
tir = tirer(r, modele[50], (200, 17, 17))
vus = 1.5 + 0.01 * np.argmax(tir.reshape(200, -1) @ np.log(modele).reshape(len(modele), -1).T - modele.sum((1, 2)), 1)
sortie['point'] = {'moyenne': ar(vus.mean(), 2), 'ecart_type': ar(vus.std(), 2)}

# Tout est inconnu sauf la forme : place dans le pixel, brillance, fond et largeur, par la même vraisemblance.
u, v = np.repeat(t, 17)[None], np.tile(t, 17)[None]


def tache(p):
    s, i, j, f, b = p.T[:, :, None]
    m = f * np.exp(-((u - i) ** 2 + (v - j) ** 2) / (2 * s * s)) / (2 * np.pi * s * s)
    return m + b, np.stack([m * (((u - i) ** 2 + (v - j) ** 2) / s ** 3 - 2 / s), m * (u - i) / s ** 2, m * (v - j) / s ** 2, m / f, np.ones_like(m)], -1)


lieu = np.round(r.uniform(-0.5, 0.5, (300, 2)), 6)
w = tirer(r, tache(np.column_stack([np.full(300, 2.0), lieu, np.full(300, 3000.0), np.full(300, 10.0)]))[0])
p = np.column_stack([np.full(300, 1.7), np.zeros((300, 2)), np.full(300, 2500.0), np.full(300, 12.0)])
for _ in range(15):
    m_, J = tache(p)
    G = J / m_[..., None]
    p = p + np.linalg.solve(np.einsum('kpi,kpj->kij', J, G), np.einsum('kpi,kp->ki', G, w - m_)[..., None])[..., 0]
sortie['point']['tout_inconnu'] = [ar(p[:, 0].mean(), 2), ar(p[:, 0].std(), 2)]
# Bougé de 8 pixels, sans bruit : trois étoiles sur fond noir reviennent si l’on exige seulement x ≥ 0.
M = np.array([[1 / 8 if (i - j) % n < 8 else 0 for j in range(n)] for i in range(n)])
e3 = np.zeros(n)
e3[[11, 18, 37]] = 1000, 700, 1500
z3 = np.full(n, e3.mean())
for _ in range(20000):
    z3 = z3 * (M.T @ (M @ e3 / np.maximum(M @ z3, 1e-12)))
sortie['bouge']['etoiles_retrouvees'] = bool(np.abs(z3 - e3).max() < 1)

# --- 5. Duel --------------------------------------------------------------------------------------------------------
Q = 12
r = np.random.default_rng(GRAINE + [11])
duel, exemples = {}, {}
RAIDEUR = {'plaques': 0.1, 'etoiles': 0.01, 'nuages': 0.1}  # ρ change la vitesse, pas la réponse
for f in (plaques, etoiles, nuages):
    nom = f.__name__
    X = np.array([f(r) for _ in range(Q)])
    Y = tirer(r, I(H * F(X)))
    res = {'rien': Y, 'tikhonov': tikhonov_regle(Y)[0], 'lucy': lucy(Y, 400)[0], 'tv': variation_totale(Y, rho=RAIDEUR[nom])[0]}
    e = {m_: rms(z - X) for m_, z in res.items()}
    p = {m_: 100 * creux(z, nom) / creux(X, nom) for m_, z in res.items()}
    duel[nom] = {'erreur': {m_: [ar(v.mean()), ar(v.std())] for m_, v in e.items()},
                 'gagne': {m_: int(sum(np.argmin(np.array(list(e.values())), 0) == i)) for i, m_ in enumerate(e)}}
    d_ = 1 if nom == 'nuages' else 0
    duel[nom]['creux'] = {m_: [ar(v.mean(), d_), ar(v.std(), d_)] for m_, v in p.items()}
    duel[nom]['moins_que_la_photo'] = {m_: int(np.sum(v < p['rien'])) for m_, v in p.items() if m_ != 'rien'}
    duel[nom]['ecart_tv'] = [ar(f_(rms(I(H * F(res['tv'])) - Y) / np.sqrt(Y.mean((1, 2)))), 2) for f_ in (np.min, np.max)]
    if nom == 'etoiles':
        pos = {m_: rms(np.maximum(res[m_], 0) - X) for m_ in ('tikhonov', 'tv')}
        duel[nom]['positif'] = {**{m_: ar(v.mean()) for m_, v in pos.items()}, 'photons_gagnent': int(np.sum(e['lucy'] < np.minimum(pos['tikhonov'], pos['tv'])))}
    haut = {'plaques': 330, 'etoiles': 600, 'nuages': 260}[nom]
    exemples[nom] = {m_: dessin(z[0], haut) for m_, z in {'vrai': X, **res}.items()}
    if COMPLET:  # tirages à part : le JSON ne change pas
        rc = np.random.default_rng(GRAINE + [20])
        X = np.array([f(rc) for _ in range(40)])
        Y = tirer(rc, I(H * F(X)))
        T = {'tikhonov': np.array([rms(tikhonov(Y, b) - X) for b in np.geomspace(0.003, 3, 25)]).min(0),
             'lucy': np.array([a for a, _ in lucy(Y, 1000, x=X)[2]]).min(0),
             'tv': np.array([rms(variation_totale(Y, dose=d, rho=RAIDEUR[nom])[0] - X) for d in (0.2, 0.4, 0.8, 1.5, 3, 6)]).min(0)}
        res = {'rien': Y, 'tikhonov': tikhonov_regle(Y)[0], 'lucy': lucy(Y, 400)[0], 'tv': variation_totale(Y, tours=1000, rho=RAIDEUR[nom])[0]}
        print(nom, 'vérité', {m_: ar(v.mean(), 1) for m_, v in T.items()}, 'règle, 40 images',
              {m_: [ar(rms(z - X).mean(), 1), ar(np.mean(100 * creux(z, nom) / creux(X, nom)))] for m_, z in res.items()}, file=sys.stderr)
sortie['duel'] = duel

# --- 6. Un a priori appris ------------------------------------------------------------------------------------------
a = np.arange(24)
DEUX, UN = np.array([1, 1, 0, 0, 1, 1.0]), np.full(6, 2 / 3)


def place(r):
    return r.integers(7, 12), r.uniform(200, 300), r.integers(8, 13)


def piece(r, forme, fixe=None):
    c, v, h = fixe or place(r)
    x = np.full((24, 24), 50.0)
    x[6:6 + h, c:c + 6] += (v - 50) * forme
    return x


def flou24(s):
    B = np.exp(-(a[:, None] - a) ** 2 / (2 * s * s))
    return B / B.sum(1, keepdims=True)


r = np.random.default_rng(GRAINE + [3])
TIRES = [place(r) for _ in range(1500)]
E = np.array([piece(None, DEUX, p) for p in TIRES])
# Un exemple = 50 + clarté × un des 25 dessins possibles (5 places, 5 hauteurs) : les produits deviennent courts.
DESSINS = np.array([piece(None, DEUX, (c, 51, h)) - 50 for c in range(7, 12) for h in range(8, 13)])
CLARTE = np.zeros((1500, 25))
for k_, (c, v, h) in enumerate(TIRES):
    CLARTE[k_, 5 * (c - 7) + h - 8] = v - 50


def appris(Y, B):
    M, w = (B @ DESSINS @ B.T).reshape(25, -1), Y.reshape(len(Y), -1) - 50
    q = (np.einsum('ei,ij,ej->e', CLARTE, M @ M.T, CLARTE) - 2 * (w @ M.T) @ CLARTE.T + (w ** 2).sum(1)[:, None]) / 2 / Y.mean((1, 2))[:, None]
    p = np.exp(q.min(1, keepdims=True) - q)
    return 50 + ((p / p.sum(1, keepdims=True) @ CLARTE) @ DESSINS.reshape(25, -1)).reshape(-1, 24, 24)


def claires(z):
    """Première et dernière colonnes du dessin clair de chaque image."""
    q = np.ptp(z, axis=1) > 0.3 * np.ptp(z, axis=(1, 2))[:, None]
    return q, np.argmax(q, 1), 23 - np.argmax(q[:, ::-1], 1)


def efface(z):
    _, i, j = claires(z)
    dedans = ((a >= i[:, None]) & (a <= j[:, None]))[:, None, :]
    return np.where(dedans, (z * dedans).sum(2, keepdims=True) / (j - i + 1)[:, None, None], z)


def essai(Y, B):
    z = appris(Y, B)
    s = efface(z)
    p, o, v = B @ z @ B.T, B @ s @ B.T, Y.mean((1, 2))
    q = lambda e: np.sqrt((e ** 2).sum((1, 2)) / v)
    return z, s, q(p - o), q(p - Y), q(o - Y)


vues = {}
for s in (2, 3.5):  # le programme 04
    B = flou24(s)
    v = piece(None, UN, (9, 250, 10))
    Y = tirer(r, B @ v @ B.T)[None]
    z, sa, d, av, ef = essai(Y, B)
    vues[str(s)] = {'photo': dessin(Y[0]), 'appris': dessin(z[0]), 'efface': dessin(sa[0]), 'nombres': [ar(d[0], 1), ar(av[0], 1), ar(ef[0], 1)]}
vues['vrai'], vues['exemples'] = dessin(v), [dessin(e) for e in E[:6]]
sortie['appris'] = vues

r = np.random.default_rng(GRAINE + [12])
verdicts, N = [], 500
for vrai, suppose, part in ((2, 2, 1), (2, 2, 0), (2.5, 2.5, 1), (2.5, 2.5, 0), (3.5, 3.5, 1), (3.5, 3.5, 0), (2.5, 2, 0), (2, 2.5, 1), (2, 2.4, 1), (2, 2, 0.75), (2, 2, 0.5), (2, 2, 0.25)):
    forme = part * DEUX + (1 - part) * UN
    X = np.array([piece(r, forme) for _ in range(N)])
    Y = tirer(r, flou24(vrai) @ X @ flou24(vrai).T)
    z, _, d, av, ef = essai(Y, flou24(suppose))
    q, i, _ = claires(z)
    w = z[:, 10:13].mean(1) - 50
    fond = 1 - w[np.arange(N), i + 2] / np.where(q, w, 0).max(1)
    verdicts.append({'vrai': vrai, 'suppose': suppose, 'vrai_creux': ar(100 * (1 - forme[2] / forme[0])), 'delta': ar(d.mean(), 1), 'creux_montre_min': ar(100 * fond.min()),
                     'confirme': int(np.sum((d >= 6) & (av < ef))), 'contredit': int(np.sum((d >= 6) & (av >= ef))), 'indecis': int(np.sum(d < 6))})
sortie['verdicts'] = verdicts
# Deux images fixées d’avance, floues, à une distance de 6 : le bruit de photons fait-il choisir la mauvaise ?
phi = lambda u: 0.5 * math.erfc(u / math.sqrt(2))
fixes = {'bruit_egal_une_sur': ar(1 / phi(3), -1)}
for s in (2, 2.5):
    B = flou24(s)
    X = np.array([piece(r, DEUX) for _ in range(100)])
    un = B @ efface(X) @ B.T
    d = B @ X @ B.T - un
    v = un.mean((1, 2))
    d *= (6 / np.sqrt((d ** 2).sum((1, 2)) / v))[:, None, None]
    # Σ d·photo suit presque une loi normale, de variance Σ d²·moyenne : l’erreur se calcule sans tirage.
    fixes[str(s)] = {nom: ar(100 * np.mean([phi(q) for q in (d ** 2).sum((1, 2)) / 2 / np.sqrt((d ** 2 * m_).sum((1, 2)))]), 1) for nom, m_ in (('faux_accepte', un), ('vrai_rejete', un + d))}
    if COMPLET:
        rc = np.random.default_rng(GRAINE + [21])
        juge = lambda Y: np.mean(((Y - un[:, None] - d[:, None]) ** 2).sum((2, 3)) < ((Y - un[:, None]) ** 2).sum((2, 3)))
        print('différence 6, σ', s, 'faux accepté', ar(100 * juge(rc.poisson(un[:, None], (100, 400, 24, 24))), 2), '% ; vrai rejeté',
              ar(100 - 100 * juge(rc.poisson((un + d)[:, None], (100, 400, 24, 24))), 2), '%', file=sys.stderr)
sortie['fixes'] = fixes

# --- 7. Le simulateur : une ligne de 64 pixels -----------------------------------------------------------------------
ligne = np.full(n, 50.0)
ligne[24:27] = ligne[30:33] = 300
ligne[44:56] = 175
tirage = np.round(np.random.default_rng(GRAINE + [1]).normal(size=n), 2)
f1 = 4 * np.sin(np.pi * np.arange(n) / n) ** 2


def noyau(s):
    d = np.minimum(g, n - g)
    h = np.exp(-d ** 2 / (2 * s * s))
    return np.fft.fft(h / h.sum()).real


cas = []
for s in (1, 2, 4):
    h = noyau(s)
    for b in (1, 3, 10):
        yl = np.fft.ifft(h * np.fft.fft(ligne)).real + b * tirage
        for beta in (0.003, 0.01, 0.03, 0.1, 0.3):
            zl_ = np.fft.ifft(h * np.fft.fft(yl) / (h * h + beta ** 2 * f1)).real
            cr = ((zl_[24:27].mean() + zl_[30:33].mean()) / 2 - zl_[27:30].mean()) / 2.5
            cas.append({'s': s, 'b': b, 'd': beta, 'creux': ar(cr, 2), 'erreur': ar(np.sqrt(np.mean((zl_ - ligne) ** 2)), 2)})
# D’autres tirages : une des cinq doses au moins sépare-t-elle les traits ?
r, parts = np.random.default_rng(GRAINE + [16]), {}
P3 = np.zeros(n)
P3[24:27] = P3[30:33] = 1 / 7.5 / 2
P3[27:30] = -1 / 7.5
for s, b in ((4, 1), (2, 10)):
    h, B = noyau(s), r.normal(size=(2000, n))
    ok = np.zeros(2000, bool)
    for beta in (0.003, 0.01, 0.03, 0.1, 0.3):
        w = np.fft.ifft(h / (h * h + beta ** 2 * f1) * np.fft.fft(P3)).real  # poids de chaque pixel de la photo dans le creux, en %
        cr = w @ np.fft.ifft(h * np.fft.fft(ligne)).real + b * (B @ w)
        ok |= (cr > 10) & (cr > 2 * b * np.sqrt(w @ w))
    parts[f'{s};{b}'] = ar(100 * ok.mean())
sortie['simulateur'] = {'tirage': tirage.tolist(), 'cas': cas, 'une_dose_separe': parts}

sortie['dessins'] = {
    'photo': dessin(y), 'bruit': dessin(np.round(165 + 4 * (y - net), 6) + 0.3), 'photo1': dessin(b1), 'divise': dessin(I(F(b1) / h1)), 'doses': {str(b): dessin(tikhonov(y, b)) for b in (0.01, 0.15, 0.5)},
    'lucy': dessin(lucy(y[None], 400)[0][0]), 'lucy_1000': dessin(zl), 'faux': {str(s): dessin(tikhonov(y10[0], 0.15, gain(s))) for s in (1.6, 2, 2.4)},
    'bords': {'vrai': dessin(xb), 'photo': dessin(yb[0]), 'fft': dessin(zf[0]), 'miroir': dessin(zm[0])}, 'duel': exemples,
}

if __name__ == '__main__':
    print(json.dumps(sortie, ensure_ascii=False))
