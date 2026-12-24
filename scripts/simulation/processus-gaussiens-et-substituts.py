"""Valeurs de référence de la leçon « Modèles de substitution et processus gaussiens ».

Écrites dans src/lib/simulateurs/references/processus-gaussiens-et-substituts.json par :
node scripts/verifier-code.mjs --ecrire processus-gaussiens-et-substituts
Un silencieux d'échappement : gaz à 500 m/s, bruit du moteur à 100, 200 et 300 Hz (98, 100 et 92 dB, inventés), tuyau
de section 1, chambre de section 10. x : longueur de la chambre, en cm. La sortie est un niveau en dB. Le calcul prend moins
d'une milliseconde ; la leçon le joue comme s'il durait une nuit. Une graine par série indépendante.
"""
import json
import os

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # de petites matrices : plusieurs fils ralentissent

import numpy as np
from scipy.interpolate import CubicSpline
from scipy.special import betaincinv, ndtr

NIVEAUX = (98, 100, 92)
R = lambda v, n=2: round(float(v), n) + 0.0
L = lambda v, n=2: [R(a, n) for a in np.ravel(v)]
rms = lambda v: float(np.sqrt(np.mean(np.square(v))))


def niveau(chaine):
    """Bruit total après une chaîne de fonctions matrice(k) -> (a, b, c, d)."""
    total = 0
    for i, n in enumerate(NIVEAUX):
        k, M = 2 * np.pi * 100 * (i + 1) / 500, (1, 0, 0, 1)
        for maillon in chaine:
            (a, b, c, d), (e, f, g, h) = M, maillon(k)
            M = a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h
        total = total + 10 ** (n / 10) * 4 / abs(sum(M)) ** 2
    return 10 * np.log10(total)


def tube(section, cm):
    q = np.asarray(cm) / 100
    return lambda k: (np.cos(k * q), 1j * np.sin(k * q) / section, 1j * section * np.sin(k * q), np.cos(k * q))


cote = lambda cm: lambda k: (1, 0, 0.1j * np.tan(k * np.asarray(cm) / 100), 1)
une = lambda x: niveau([tube(10, x)])
deux = lambda X: niveau([tube(10, X[:, 0]), tube(1, 10), tube(5, X[:, 1])])


def formule(x):
    """Même silencieux, par la formule des manuels : contrôle indépendant des matrices."""
    k = 2 * np.pi * np.array([1, 2, 3]) / 5
    return 10 * np.log10(sum(10 ** (n / 10) / (1 + 0.25 * 9.9**2 * np.sin(q * np.asarray(x) / 100) ** 2) for n, q in zip(NIVEAUX, k)))


grille = np.arange(20, 121.0)
vrai = une(grille)
assert np.allclose(vrai, formule(grille), atol=1e-9)


def rho(d, noyau):
    if noyau == "se":
        return np.exp(-(d**2) / 2)
    if noyau == "m12":
        return np.exp(-d)
    q = np.sqrt(5) * d
    return (1 + q + q * q / 3) * np.exp(-q)


def gp(x, y, ou, l, u0=3.0, m0=94.0, noyau="se", eta=0.003, sigma=0.0):
    x, ou = np.asarray(x, float), np.atleast_1d(np.asarray(ou, float))
    K = u0**2 * rho(abs(x[:, None] - x) / l, noyau) + (eta**2 + sigma**2) * np.eye(len(x))
    k = u0**2 * rho(abs(ou[:, None] - x) / l, noyau)
    G = np.linalg.cholesky(K)
    w = np.linalg.solve(G, k.T)
    c = np.linalg.solve(G, y - m0)
    return m0 + w.T @ c, np.sqrt(np.maximum(u0**2 - np.sum(w**2, 0), 0)), -c @ c / 2 - np.log(np.diag(G)).sum() - len(x) / 2 * np.log(2 * np.pi)


def ei(m, u, b):
    u = np.maximum(u, 1e-12)
    return (b - m) * ndtr((b - m) / u) + u * np.exp(-(((b - m) / u) ** 2) / 2) / np.sqrt(2 * np.pi)


def part(m, u, v=vrai):
    return float(np.mean(abs(v - m) <= 1.96 * u + 1e-9))


# --- Chapitre 1 : six nuits, parabole et spline
six = np.arange(20, 121.0, 20)
y6 = une(six)
parabole = np.polyval(np.polyfit(six, y6, 2), grille)
spline = CubicSpline(six, y6)(grille)
pres = np.arange(50, 77, 5.0)
creux = np.arange(45, 78, 1.0)
petite = np.polyval(np.polyfit(pres, une(pres), 2), creux)
chap1 = dict(
    vrai=L(vrai, 3), six=L(y6, 1), parabole=dict(pire=R(abs(parabole - vrai).max(), 1), typique=R(rms(parabole - vrai), 1)),
    spline=dict(pire=R(abs(spline - vrai).max(), 1), typique=R(rms(spline - vrai), 1), ou=int(grille[abs(spline - vrai).argmax()])),
    petite=dict(pire=R(abs(petite - une(creux)).max(), 2)), creux=[int(grille[vrai.argmin()]), R(vrai.min())], second=[95, R(une(95.0))], bosse=[83, R(une(83.0))],
    ans=R(1000 / 365.25, 2))

# --- Chapitre 2 : conditionner à la main, puis la bande
un = gp([40], np.array([91.9]), [45, 50, 60, 80, 120], 20, eta=0)
paire = gp([40, 60], np.array([91.9, 90.0]), [50, 80, 200], 20, eta=0)
g20 = gp(six, y6, grille, 20)
chap2 = dict(
    rho={str(d): R(rho(d / 20, "se"), 3) for d in (5, 10, 20, 40, 60, 80)}, un=dict(m=L(un[0]), u=L(un[1])), paire=dict(m=L(paire[0]), u=L(paire[1])),
    vrai50=R(une(50.0)), vrai200=R(une(200.0)), couverture20=R(part(*g20[:2])), pire20=R(abs(g20[0] - vrai).max(), 1), a80=L([g20[0][65], g20[1][65], vrai[65]]))

# --- Chapitre 3 : longueur, noyau, vraisemblance, conditionnement
longueurs = np.geomspace(3, 200, 300)


def profil(x, y, l, noyau="se", m0=94.0):
    """Vraisemblance avec la meilleure amplitude, en formule fermée ; pépite relative de 0,001."""
    G = np.linalg.cholesky(rho(abs(x[:, None] - x) / l, noyau) + 1e-6 * np.eye(len(x)))
    c = np.linalg.solve(G, y - m0)
    u2 = c @ c / len(x)
    return -len(x) / 2 * (np.log(2 * np.pi * u2) + 1) - np.log(np.diag(G)).sum(), np.sqrt(u2)


def mis_de_cote(x, y, l, u0, noyau="se", m0=94.0):
    """Chaque nuit devinée sans elle, écart compté en écarts types ; vérifié contre le calcul direct."""
    P = np.linalg.inv(u0**2 * (rho(abs(x[:, None] - x) / l, noyau) + 1e-6 * np.eye(len(x))))
    z = P @ (y - m0) / np.sqrt(np.diag(P))
    m, u, _ = gp(x[1:], y[1:], x[:1], l, u0, m0, noyau, 0.001 * u0)
    assert abs((y[0] - m[0]) / np.hypot(u[0], 0.001 * u0) - z[0]) < 1e-3
    return z


def regle(x, noyau):
    y = une(x)
    v = np.array([profil(x, y, l, noyau) for l in longueurs])
    k = int(v[:, 0].argmax())
    pics = [int(round(longueurs[i])) for i in range(1, len(v) - 1) if v[i, 0] > max(v[i - 1, 0], v[i + 1, 0])]
    l, u0 = longueurs[k], v[k, 1]
    m, u, _ = gp(x, y, grille, l, u0, noyau=noyau, eta=0.001 * u0)
    return dict(l=R(l, 0), bord=bool(k == 0), u0=R(u0, 1), pics=pics, typique=R(rms(m - vrai), 2), pire=R(abs(m - vrai).max(), 1), couverture=R(part(m, u)),
                z=L(mis_de_cote(x, y, l, u0, noyau), 1), dehors=[int(g) for g in grille[abs(vrai - m) > 1.96 * u + 1e-9]])


onze, huit = np.linspace(20, 120, 11), np.linspace(20, 120, 8)
quatre = np.array([30.0, 45, 60, 110])
fixe = {n: {str(l): R(gp(x, une(x), grille, l)[2], 1) for l in (5, 10, 15, 20, 30)[: 3 if n == "onze" else 5]} for n, x in (("quatre", quatre), ("six", six), ("onze", onze))}
serre = np.arange(20, 121.0)


def marche(l, noyau):
    f = lambda x: np.where(np.asarray(x) < 70, 95.0, 91.0)
    m, u, _ = gp(six, f(six), grille, l, noyau=noyau)
    return dict(haut=R(m.max(), 1), bas=R(m.min(), 1), couverture=R(part(m, u, f(grille))), z=L(mis_de_cote(six, f(six), l, 3, noyau), 1))


tasse = lambda pep: float(np.linalg.cond(rho(abs(serre[:, None] - serre) / 20, "se") + pep * np.eye(101)))
try:
    np.linalg.cholesky(rho(abs(serre[:, None] - serre) / 20, "se"))
    echoue = False
except np.linalg.LinAlgError:
    echoue = True
entieres = np.arange(3, 201.0)
lv = np.array([profil(onze, une(onze), l, "m52")[0] for l in entieres])
plausible = entieres[lv > lv.max() - 1.92]
l11 = longueurs[int(np.argmax([profil(onze, une(onze), l, "m52")[0] for l in longueurs]))]
z11 = np.sort(abs(mis_de_cote(onze, une(onze), l11, profil(onze, une(onze), l11, "m52")[1], "m52")))
bruit = gp([40], np.array([91.9]), [40], 20, eta=0, sigma=0.5)
# Tube de côté, fermé au bout, de section 0,1 ; chambre de 83 cm ; on fait varier la longueur du tube.
fente = lambda s: niveau([tube(10, 83), cote(s)])
plan_f = np.array([20.0, 35, 50, 80, 95, 110])
vf = fente(grille)
yf = fente(plan_f)
vv = np.array([profil(plan_f, yf, l, "m52", yf.mean()) for l in longueurs])
kf = int(vv[:, 0].argmax())
mf, uf, _ = gp(plan_f, yf, grille, longueurs[kf], vv[kf, 1], yf.mean(), "m52", 0.001 * vv[kf, 1])
zf = mis_de_cote(plan_f, yf, longueurs[kf], vv[kf, 1], "m52", yf.mean())
gain_f = ei(mf, uf, yf.min()).max()
x, y = list(plan_f), list(yf)
for _ in range(10):
    v = np.array([profil(np.array(x), np.array(y), l, "m52", np.mean(y)) for l in longueurs[::3]])
    k = int(v[:, 0].argmax())
    m, u, _ = gp(x, np.array(y), grille, longueurs[::3][k], v[k, 1], np.mean(y), "m52", 0.001 * v[k, 1])
    q = ei(m, u, min(y))
    q[[int(a - 20) for a in x]] = -1
    x.append(float(grille[q.argmax()])), y.append(float(fente(x[-1])))
chap3 = dict(
    fixe=fixe, couvertures={n: {str(l): R(part(*gp(x, une(x), grille, l)[:2])) for l in (5, 10, 15, 20, 30)} for n, x in (("quatre", quatre), ("six", six))},
    z20=L(mis_de_cote(six, y6, 20, 3), 1), z10=L(mis_de_cote(six, y6, 10, 3), 1),
    regle={f"{n}_{g}": regle(x, g) for n, x in (("six", six), ("huit", huit), ("onze", onze)) for g in ("se", "m52")},
    marche=marche(20, "se"), marche_m12=marche(20, "m12"), echoue=echoue, kappa=dict(paire=float(f"{(1 + rho(0.005, 'se')) / (1 - rho(0.005, 'se')):.2g}"), pepite=float(f"{tasse(1e-6):.1e}")),
    bruit=[R(bruit[0][0]), R(bruit[1][0])], onze=dict(z=L(z11[-2:], 3), plausible=[int(plausible.min()), int(plausible.max())]),
    fente=dict(courbe=L(vf, 1), six=L(yf, 1), l=R(longueurs[kf], 0), u0=R(vv[kf, 1], 2), bande=[R((mf - 1.96 * uf).min(), 1), R((mf + 1.96 * uf).max(), 1)], creux=[int(grille[vf.argmin()]), R(vf.min(), 1)], bosse=[int(grille[vf.argmax()]), R(vf.max(), 1)],
               couverture=R(part(mf, uf, vf)), z=L(zf, 1), gain=R(gain_f), suite=[int(a) for a in x[6:]], meilleur=R(min(y), 1)))

# --- Chapitres 4 et 5 : deux chambres (sections 10 et 5, 10 cm de tuyau entre elles), de 20 à 90 cm chacune
LG = np.geomspace(10, 160, 9)
P1, P2 = [a.ravel()[:, None, None] for a in np.meshgrid(LG, LG, indexing="ij")]
cm = np.arange(20, 91.0)
carte = np.array([(a, b) for a in cm for b in cm])
vraie = deux(carte)


def hyper(n, *g, exact=False):
    """Hypercube latin de n points : rang de tranche mélangé, plus un tirage dans la tranche."""
    rng = np.random.default_rng([2026, *g])
    rangs = np.array([rng.permutation(n) for _ in range(2)]).T
    brut = 20 + 70 * (rangs + rng.random((n, 2))) / n
    return brut if exact else np.round(brut)


def ajuste(X, y, P1=P1, P2=P2):
    d = (X[:, None] - X) ** 2
    K = rho(np.sqrt(d[..., 0] / P1**2 + d[..., 1] / P2**2), "m52") + 1e-6 * np.eye(len(X))
    G = np.linalg.cholesky(K)
    r = y - y.mean()
    u2 = np.einsum("i,kij,j->k", r, np.linalg.inv(K), r) / len(X)
    k = int(np.argmax(-len(X) / 2 * np.log(u2) - np.log(np.diagonal(G, axis1=1, axis2=2)).sum(1)))
    return P1[k, 0, 0], P2[k, 0, 0], np.sqrt(u2[k])


def predit(X, y, ou, a, b, u0):
    dist = lambda U, V: np.sqrt((U[:, None, 0] - V[:, 0]) ** 2 / a**2 + (U[:, None, 1] - V[:, 1]) ** 2 / b**2)
    G = np.linalg.cholesky(rho(dist(X, X), "m52") + 1e-6 * np.eye(len(X)))
    w = np.linalg.solve(G, rho(dist(ou, X), "m52").T)
    return y.mean() + w.T @ np.linalg.solve(G, y - y.mean()), u0 * np.sqrt(np.maximum(1 - np.sum(w**2, 0), 0))


degre2 = lambda X: np.c_[np.ones(len(X)), (X - 55) / 35, ((X - 55) / 35) ** 2, np.prod((X - 55) / 35, axis=1)]
X, V = hyper(40, 1), np.random.default_rng([2026, 2]).integers(20, 91, (10, 2)).astype(float)
Y = deux(X)
p = ajuste(X, Y)
mille = np.random.default_rng([2026, 3]).uniform(20, 90, (1000, 2))
mv, uv = predit(X, Y, V, *p)
m1, u1 = predit(X, Y, mille, *p)
v1000 = deux(mille)
mc, uc = predit(X, Y, carte, *p)
theta = np.linalg.lstsq(degre2(X), Y, rcond=None)[0]
bilans = []
for n in (10, 20, 40):
    b = []
    for s in range(20):
        A = hyper(n, 4, n, s)
        m, u = predit(A, deux(A), mille, *ajuste(A, deux(A)))
        b.append((rms(m - v1000), part(m, u, v1000)))
    b = np.array(b)
    bilans.append(dict(n=n, typique=R(np.median(b[:, 0]), 1), pire=R(b[:, 0].max(), 1), couverture=R(np.median(b[:, 1])), basse=R(b[:, 1].min(), 1)))


def suivi(s, depart=8, total=20):
    A = hyper(depart, 5, s)
    y = deux(A)
    while len(y) < total:
        m, u = predit(A, y, carte, *ajuste(A, y))
        j = int(ei(m, u, y.min()).argmax())
        A, y = np.vstack([A, carte[j]]), np.append(y, vraie[j])
    return y


def descente(s, pas, depart=8, total=20):
    """Nelder-Mead (réflexion 1, allongement 2, contraction et rétrécissement 1/2), sans dérivée ni substitut.

    Mêmes huit nuits que suivi(s) ; le triangle part de la meilleure, premier pas vers l'intérieur du domaine. Une nuit par couple
    neuf, au centimètre ; un couple déjà calculé ne coûte rien. Hors du domaine : refusé, sans nuit. Quand les trois sommets
    tombent au même centimètre, le triangle repart de la nuit de départ suivante, par ordre de bruit.
    Les sommets sont des fractions de puissance de deux : aucun arrondi ne dépend de la machine.
    """
    A = hyper(depart, 5, s)
    vu = {tuple(int(c) for c in a): v for a, v in zip(A, deux(A))}
    departs = sorted(vu, key=vu.get)

    class Fini(Exception):
        pass

    def f(q):
        if min(q) < 20 or max(q) > 90:
            return np.inf
        a = tuple(int(np.floor(c + 0.5)) for c in q)
        if a not in vu:
            if len(vu) == total:
                raise Fini
            vu[a] = vraie[71 * (a[0] - 20) + a[1] - 20]
        return vu[a]

    try:
        for a in departs:
            t = [np.array(a, float) for _ in range(3)]
            for i in (0, 1):
                t[i + 1][i] += pas if a[i] < 55 else -pas
            t = [(f(q), q) for q in t]
            while len({tuple(np.floor(q + 0.5)) for _, q in t}) > 1:
                t.sort(key=lambda e: e[0])
                c, pire = (t[0][1] + t[1][1]) / 2, t[2]
                refl = 2 * c - pire[1]
                g = f(refl)
                if g < t[0][0]:
                    q = 3 * c - 2 * pire[1]
                    h = f(q)
                    t[2] = (h, q) if h < g else (g, refl)
                elif g < t[1][0]:
                    t[2] = g, refl
                else:
                    q = (c + (refl if g < pire[0] else pire[1])) / 2
                    h = f(q)
                    if h < min(g, pire[0]):
                        t[2] = h, q
                    else:
                        t = [t[0]] + [(f(q), q) for q in ((t[0][1] + e[1]) / 2 for e in t[1:])]
    except Fini:
        pass
    return min(vu.values())


PAS = (10, 15, 20, 30)
ecarts, fin = [], vraie.min()
for s in range(40):
    y = suivi(s)
    B, C = hyper(20, 6, s), hyper(19, 7, s)
    yc = deux(C)
    last = vraie[int(predit(C, yc, carte, *ajuste(C, yc))[0].argmin())]
    ecarts.append((y.min() - fin, deux(B).min() - fin, min(yc.min(), last) - fin, y[:8].min() - fin, *(descente(s, q) - fin for q in PAS)))
ecarts = np.array(ecarts)
duel = {n: dict(mediane=R(np.median(e), 1), pire=R(e.max(), 1), pres=int(np.sum(e < 0.1)), tres_pres=int(np.sum(e < 0.03))) for n, e in zip(("ei", "latin", "latin_puis_creux", "depart", *(f"descente{q}" for q in PAS)), ecarts.T)}


def bornes(k, n=40):
    """Intervalle exact à 95 % pour k réussites sur n, en pour cent."""
    return [0 if k == 0 else R(100 * betaincinv(k, n - k + 1, 0.025), 0), 100 if k == n else R(100 * betaincinv(k + 1, n - k, 0.975), 0)]


# Ce que valent les dix nuits de contrôle, les mille couples, et les 40 nuits devinées une à une
e10, e1000 = abs(mv - deux(V)), abs(m1 - v1000)
bord = np.minimum(mille - 20, 90 - mille).min(1) < 7
LC = np.arange(30, 100.0), np.arange(25, 60.0)
fin1, fin2 = [a.ravel()[:, None, None] for a in np.meshgrid(*LC, indexing="ij")]
pf = ajuste(X, Y, fin1, fin2)
mf2, uf2 = predit(X, Y, V, *pf)
mf3, uf3 = predit(X, Y, mille, *pf)
P40 = np.linalg.inv(rho(np.sqrt((X[:, None, 0] - X[:, 0]) ** 2 / p[0] ** 2 + (X[:, None, 1] - X[:, 1]) ** 2 / p[1] ** 2), "m52") + 1e-6 * np.eye(40))
z40 = abs(P40 @ (Y - Y.mean()) / np.sqrt(np.diag(P40)) / p[2])
brut = hyper(40, 1, exact=True)
tranches = lambda A: [len(set(np.minimum(np.floor((A[:, i] - 20) / 1.75 + 1e-9), 39))) for i in (0, 1)]
fiable = dict(
    dix=L(e10, 2), sous04=int(np.sum(e10 < 0.4)), sans_pire=R(rms(np.sort(e10)[:-1]), 2),
    mediane=R(np.median(e1000), 2), plus1=int(np.sum(e1000 > 1)), pire_en=L(mille[e1000.argmax()], 0), elargir=R(np.quantile(e1000 / u1, 0.95) / 1.96, 1),
    bord=[R(rms(e1000[bord]), 1), R(part(m1[bord], u1[bord], v1000[bord]))], interieur=[R(rms(e1000[~bord]), 2), R(part(m1[~bord], u1[~bord], v1000[~bord]))],
    croisee=dict(dehors=int(np.sum(z40 > 1.96)), max=R(z40.max(), 1)), fines=dict(longueurs=L(pf[:2], 0), dix=R(rms(mf2 - deux(V)), 2), dedans=int(np.sum(abs(mf2 - deux(V)) <= 1.96 * uf2)), mille=R(rms(mf3 - v1000), 2), part=R(part(mf3, uf3, v1000))),
    tranches=dict(avant=tranches(brut), apres=tranches(X)), bornes={str(k): bornes(k) for k in (13, 32, 39, 40)})
chap45 = dict(
    longueurs=L(p[:2], 0), u0=R(p[2], 1), validation=dict(typique=R(rms(mv - deux(V)), 2), dedans=int(np.sum(abs(mv - deux(V)) <= 1.96 * uv)), pire=R(abs(mv - deux(V)).max(), 1)),
    mille=dict(typique=R(rms(m1 - v1000), 2), dedans=R(part(m1, u1, v1000), 2), pire=R(abs(m1 - v1000).max(), 1), marge=R(np.median(1.96 * u1), 1), sous92=[int(np.sum(m1 < 92)), int(np.sum(v1000 < 92))]),
    degre2=R(rms(degre2(mille) @ theta - v1000), 1), dispersion=R(v1000.std(), 1), plage=L([v1000.min(), v1000.max()], 1), optimum=[*map(int, carte[vraie.argmin()]), R(fin, 1)], devine=[*map(int, carte[mc.argmin()]), R(mc.min(), 1), R(vraie[mc.argmin()], 1)],
    points=[[int(a), int(b), R(v, 1), R(m, 1), R(1.96 * u, 1)] for (a, b), v, m, u in zip(V, deux(V), mv, uv)], carte=L(mc.reshape(71, 71)[::5, ::5], 1), tris=[L(np.sort(e), 2) for e in ecarts.T[:3]],
    bilans=bilans, duel=duel, fiable=fiable, plan=[[int(a) for a in q] for q in X], plan_brut=[L(q, 2) for q in brut], plan8=[[int(a) for a in q] for q in hyper(8, 5, 0)])

# Boucle de la carte « une nuit après l'autre », longueur fixée à 15 cm
x, boucle = [30.0, 50, 90, 110], []
while True:
    m, u, _ = gp(x, une(np.array(x)), grille, 15)
    q = ei(m, u, une(np.array(x)).min())
    j = int(q.argmax())
    boucle.append([int(grille[j]), R(q[j], 3), R(m[j], 1), R(u[j], 2), R(vrai[j], 1)])
    if q[j] < 0.05:
        break
    x.append(float(grille[j]))

simulateur = []
for l in (5, 10, 20, 30):
    x = list(quatre)
    for n in (4, 5, 6):
        m, u, _ = gp(x, une(np.array(x)), grille, l)
        q = ei(m, u, une(np.array(x)).min())
        q[[int(a - 20) for a in x]] = -1
        j = int(q.argmax())
        simulateur.append(dict(l=l, n=n, ou=int(grille[j]), ei=R(q[j], 3), m=R(m[j]), u=R(u[j]), couverture=R(part(m, u)), trace=L(m[::20])))
        x.append(float(grille[j]))
exemple = dict(sage=R(ei(90.5, 0.3, 90), 3), hardi=R(ei(92, 2, 90), 3))
print(json.dumps(dict(chap1=chap1, chap2=chap2, chap3=chap3, chap45=chap45, boucle=boucle, exemple=exemple, simulateur=simulateur), ensure_ascii=False))
