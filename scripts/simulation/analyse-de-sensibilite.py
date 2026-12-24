"""Valeurs de référence de la leçon « Analyse de sensibilité » : simulateur et nombres des cartes.

Écrites dans src/lib/simulateurs/references/analyse-de-sensibilite.json par :
node scripts/verifier-code.mjs --ecrire analyse-de-sensibilite
Deux modèles de la facture : la formule du mois (chapitres 1 à 4), la simulation heure par heure (chapitre 5).
Les parts de la formule sont intégrées sur une grille, sans tirage ; un second calcul par tables échangées les confirme.
"""
import json
from itertools import product
from math import factorial

import numpy as np
from numpy.polynomial import hermite_e as He
from numpy.polynomial import legendre as Le
from scipy.special import ndtri
from scipy.stats import qmc

NOMS = ["G", "T_d", "Q", "T_c", "C"]
U = np.array([4, 1.5, 100 / 3**0.5, 0.5, 0.144])
formule = lambda G, Td, Q, Tc, C: 0.144 * np.maximum(0, G * (Tc - Td) - Q)


def heures(G, Td, Q, Tc, C, midi=1.0):
    """Facture heure par heure ; « midi » : part de la chaleur gratuite reçue de 10 h à 16 h, le reste jour et nuit."""
    C, T, E = C * 1e6 / 3600, Tc, 0
    for t in range(48):
        libre = T + (Q * ((1 - midi) + 4 * midi * (10 <= t % 24 < 16)) - G * (T - Td - 4 * np.cos(np.pi * (t - 15) / 12))) / C
        E = E + (t >= 24) * C * np.maximum(0, Tc - libre)
        T = np.maximum(Tc, libre)
    return 0.006 * E


def lois(u, Td=14.0, Q=250.0, uG=4.0, dQ=100.0):
    z = ndtri(np.clip(u, 1e-12, 1 - 1e-12)).T
    return [40 + uG * z[0], Td + 1.5 * z[1], Q - dQ + 2 * dQ * u[:, 2], 20 + 0.5 * z[3], 1.44 + 0.144 * z[4]]


def indices(f, x, N, h, d=5):
    u = qmc.Sobol(2 * d, rng=h).random(N)
    a, b = u[:, :d], u[:, d:]
    y1, y2 = f(x(a)), f(x(b))
    V = np.concatenate([y1, y2]).var()
    r = []
    for i in range(d):
        m = a.copy()
        m[:, i] = b[:, i]
        y = f(x(m))
        r.append([np.mean(y2 * (y - y1)) / V, np.mean((y1 - y) ** 2) / (2 * V)])
    return np.array(r), float(np.concatenate([y1, y2]).mean()), float(V**0.5)


def parts(f, N=2**14, **k):
    r, m, s = indices(lambda x: f(*x), lambda u: lois(u, **k), N, np.random.default_rng(2030))
    return dict(moyenne=round(m, 1), ecart=round(s, 1), S=[round(v) + 0 for v in (100 * r[:, 0]).tolist()], T=[round(v) + 0 for v in (100 * r[:, 1]).tolist()])


# Étude locale : effet d’un écart type de chaque entrée, au centre.
def local(f, x):
    e = np.array([(f(*(x + h)) - f(*(x - h))) / 0.02 for h in 0.01 * np.diag(U)])
    V = (e**2).sum()
    return dict(centre=round(float(f(*x)), 2), effets=[round(float(v), 2) + 0 for v in e], uc=round(float(V**0.5), 2), parts=[round(100 * float(v**2 / V)) for v in e] if V else None)


JAN, AVR = np.array([40, 5, 200, 20, 1.44]), np.array([40, 14, 250, 20, 1.44])
locales = dict(janvier=local(formule, JAN), avril=local(formule, AVR), heures_avril=local(heures, AVR), heures_janvier=local(heures, JAN))

# Avril avec la formule, intégrée sur une grille (la moyenne sur Q se calcule à la main).
z = np.linspace(-6, 6, 97)
w = np.exp(-z * z / 2)
w /= w.sum()
G, Td, Tc = np.meshgrid(40 + 4 * z, 14 + 1.5 * z, 20 + 0.5 * z, indexing="ij")
L = G * (Tc - Td)
P = lambda q, n: np.maximum(0, L - q) ** n / n
M1, M2 = 0.144 * (P(150, 2) - P(350, 2)) / 200, 0.144**2 * (P(150, 3) - P(350, 3)) / 200
W = w[:, None, None] * w[None, :, None] * w[None, None, :]
mu = float((W * M1).sum())
V = float((W * M2).sum()) - mu**2
eG, eT, eC = np.einsum("ijk,j,k", M1, w, w), np.einsum("ijk,i,k", M1, w, w), np.einsum("ijk,i,j", M1, w, w)
q = 150 + 200 * (np.arange(100) + 0.5) / 100
eQ = np.array([0.144 * float((W * np.maximum(0, L - v)).sum()) for v in q])
S = [100 * float((p * (e - mu) ** 2).sum()) / V for p, e in ((w, eG), (w, eT), (np.full(100, 0.01), eQ), (w, eC))]
# Parts totales : ce qui reste de variance quand toutes les autres entrées sont connues.
reste = {"Q": float((W * (M2 - M1**2)).sum()), "G": 0.0, "T_d": 0.0, "T_c": 0.0}
for v in 150 + 200 * (np.arange(40) + 0.5) / 40:
    y = 0.144 * np.maximum(0, L - v)
    for axe, nom in enumerate(("G", "T_d", "T_c")):
        p = np.tensordot(y**2, w, axes=([axe], [0])) - np.tensordot(y, w, axes=([axe], [0])) ** 2
        reste[nom] += float(w @ p @ w) / 40
totaux = [round(100 * reste[n] / V, 1) for n in ("G", "T_d", "Q", "T_c")]
# Facture moyenne par tranche de température dehors (cinq tranches de même probabilité).
fin = 14 + 1.5 * ndtri((np.arange(5000) + 0.5) / 5000)
tranches = np.interp(fin, 14 + 1.5 * z, eT).reshape(5, -1).mean(1)
avril = dict(moyenne=round(mu, 2), ecart=round(V**0.5, 2), payes=round(100 * float((W * np.clip((L - 150) / 200, 0, 1)).sum())), S=[round(v, 1) for v in S], T=totaux, somme=round(sum(S)), tranches=[round(float(v), 1) for v in tranches], part_tranches=round(100 * float(((tranches - mu) ** 2).mean()) / V), courbe=[round(float(v), 2) for v in np.interp([11, 12, 13, 14, 15, 16, 17], 14 + 1.5 * z, eT)])

# Écart type de la facture quand la température dehors est connue exactement (11 puis 16 °C).
G2, Tc2 = np.meshgrid(40 + 4 * z, 20 + 0.5 * z, indexing="ij")
ecart_sachant = []
for v in (11, 16):
    l = G2 * (Tc2 - v)
    P2 = lambda q, n: np.maximum(0, l - q) ** n / n
    e1, e2 = (float(w @ (0.144 ** (n - 1) * (P2(150, n) - P2(350, n)) / 200) @ w) for n in (2, 3))
    ecart_sachant.append(round((e2 - e1**2) ** 0.5, 1))
avril["ecart_sachant_Td"] = ecart_sachant

# Janvier avec la formule : un polynôme, variances exactes (W²), sans le plancher.
v = dict(G=60**2, T_d=60**2, Q=100**2 / 3, T_c=20**2, G_Td=6**2, G_Tc=2**2)
janvier = {k: round(100 * x / sum(v.values()), 1) for k, x in v.items()}

# Morris : un essai de dix trajectoires classe-t-il bien ?
bas, haut = np.array([32, 11, 150, 19, 1.152]), np.array([48, 17, 350, 21, 1.728])


def morris(r, h, facture=formule):
    """r trajectoires d’un coup, même méthode que le programme de la leçon."""
    s = h.choice([-1, 1], (r, 5))
    x = np.where(s > 0, 0, 1) + s * h.integers(0, 2, (r, 5)) / 3
    y, e, l = facture(*(bas + x * (haut - bas)).T), np.zeros((r, 5)), np.arange(r)
    for i in h.permuted(np.tile(np.arange(5), (r, 1)), axis=1).T:
        x[l, i] += s[l, i] * 2 / 3
        n = facture(*(bas + x * (haut - bas)).T)
        e[l, i], y = (n - y) / (s[l, i] * 2 / 3), n
    return e


h = np.random.default_rng(2031)
e = morris(200_000, h)
essais = np.abs(e.reshape(20_000, 10, 5)).mean(1)
ordre = np.argsort(-essais, axis=1)
cent = np.argsort(-np.abs(e.reshape(2000, 100, 5)).mean(1), axis=1)
screening = dict(m=[round(float(v), 1) for v in np.abs(e).mean(0)], s=[round(float(v), 1) for v in e.std(0)], premier=round(100 * float((ordre[:, 0] == 1).mean())), ordre_juste=round(100 * float((ordre == [1, 2, 0, 3, 4]).all(1).mean())), ordre_juste_100=round(100 * float((cent == [1, 2, 0, 3, 4]).all(1).mean())), C_dernier=round(100 * float((ordre[:, 4] == 4).mean())), Q_quatrieme=round(100 * float((ordre[:, 3] == 2).mean())), Q_premier=round(100 * float((ordre[:, 0] == 2).mean())))
# Par heures, C agit un peu : dix trajectoires la classent-elles encore dernière ? 2 000 essais.
e = np.abs(morris(20_000, np.random.default_rng(2035), heures))
screening["heures"] = dict(m=[round(float(v), 1) for v in e.mean(0)], C_dernier=round(100 * float((e.reshape(2000, 10, 5).mean(1).argmin(1) == 4).mean())))

# Ishigami : valeurs exactes, et combien d’intervalles « à 95 % » les contiennent.
a, b = 7, 0.1
VI = a**2 / 8 + b * np.pi**4 / 5 + b**2 * np.pi**8 / 18 + 0.5
V13 = 8 * b**2 * np.pi**8 / 225
exact = np.array([[(1 + b * np.pi**4 / 5) ** 2 / 2, (1 + b * np.pi**4 / 5) ** 2 / 2 + V13], [a**2 / 8, a**2 / 8], [0, V13]]) / VI
ishi = lambda x: np.sin(x.T[0]) + a * np.sin(x.T[1]) ** 2 + b * x.T[2] ** 4 * np.sin(x.T[0])
couverture = []
for N in (64, 1024):
    h = np.random.default_rng([2032, N])
    k = np.array([[indices(ishi, lambda u: u * 2 * np.pi - np.pi, N, h, 3)[0] for _ in range(8)] for _ in range(100)])
    couverture.append([N, round(100 * float((np.abs(k.mean(1) - exact) < 2.365 * k.std(1, ddof=1) / 8**0.5).mean()))])
ishigami = dict(V=round(float(VI), 3), exact=[[round(float(v), 4) for v in l] for l in exact], couverture=couverture)


# Chaos polynomial de degré q, ajusté par moindres carrés ; Q2 : part de la variance retrouvée sur des simulations neuves.
def base(z, x, q):
    d = np.array([t for t in product(range(q + 1), repeat=4) if sum(t) <= q])
    c = [np.prod([He.hermeval(z[:, j], np.eye(q + 1)[t[j]]) / factorial(t[j]) ** 0.5 for j in range(3)], axis=0) * Le.legval(x, np.eye(q + 1)[t[3]]) * (2 * t[3] + 1) ** 0.5 for t in d]
    return np.array(c).T, d


def chaos(x0, q, n, graine=None, neuves=100_000):
    f = lambda z, x: formule(40 + 4 * z[:, 0], x0[1] + 1.5 * z[:, 1], x0[2] + 100 * x, 20 + 0.5 * z[:, 2], 0)
    h = np.random.default_rng([2026, q] if graine is None else [2037, graine])
    z, x = h.normal(size=(n, 3)), h.uniform(-1, 1, n)
    B, d = base(z, x, q)
    c = np.linalg.lstsq(B, f(z, x), rcond=None)[0]
    z, x = h.normal(size=(neuves, 3)), h.uniform(-1, 1, neuves)
    y = f(z, x)
    v = float((c[1:] ** 2).sum())
    seuls = [100 * float((c[(d[:, j] > 0) & (d.sum(1) == d[:, j])] ** 2).sum()) / v for j in (0, 1, 3, 2)]
    return dict(termes=len(d), n=n, manque=round(100 * float(np.mean((y - base(z, x, q)[0] @ c) ** 2) / y.var()), 1), S=[round(s, 1) for s in seuls], somme=round(sum(seuls), 1))


polynomes = dict(janvier=chaos(JAN, 2, 60), avril_1=chaos(AVR, 1, 60), avril_2=chaos(AVR, 2, 60))


# Budget égal, avril, formule du mois : part des essais qui rangent bien T_d, Q, G, T_c. Arrondie à 5 points.
def budget(R=2000):
    h = np.random.default_rng(2036)
    f = lambda z, x: formule(40 + 4 * z[..., 0], 14 + 1.5 * z[..., 1], 250 + 100 * x, 20 + 0.5 * z[..., 2], 0)
    juste = lambda e: 5 * round(20 * float((np.argsort(-np.array(e), axis=1) == [1, 2, 0, 3]).all(1).mean()))
    z, x = h.normal(size=(R, 60, 3)), h.uniform(-1, 1, (R, 60))
    y, r = f(z, x), {}
    for q, nom in ((1, "regression"), (2, "degre_2")):
        B, d = base(z.reshape(-1, 3), x.ravel(), q)
        k = np.array([np.linalg.lstsq(b, v, rcond=None)[0] for b, v in zip(B.reshape(R, 60, -1), y)]) ** 2
        r[nom] = juste(np.stack([k[:, d[:, j] > 0].sum(1) for j in (0, 1, 3, 2)], 1))  # rangées par le total
        r[nom + "_seules"] = juste(np.stack([k[:, (d[:, j] > 0) & (d.sum(1) == d[:, j])].sum(1) for j in (0, 1, 3, 2)], 1))  # par le premier ordre
    z, x, e = h.normal(size=(R, 5, 3)), h.uniform(-1, 1, (R, 5)), []  # cinq points, 11 simulations chacun
    for j in (0, 1, 3, 2):
        dz, dx = 0.5 * (np.arange(3) == j), 0.5 / 3**0.5 * (j == 3)
        e.append(((f(z + dz, x + dx) - f(z - dz, x - dx)) ** 2).mean(1))
    return r | dict(pentes=juste(np.array(e).T))


polynomes["budget"] = budget()
polynomes["grand"] = [chaos(AVR, q, 100_000) for q in (1, 2)]
jeux = np.array([(lambda p: [p["manque"], p["S"][1]])(chaos(AVR, 2, 60, g, 5_000)) for g in range(300)])
polynomes["jeux_de_60"] = np.quantile(jeux, [0.1, 0.9], axis=0).round().T.astype(int).tolist()

# Heure par heure : parts, et ce qui les change.
heure = dict(
    janvier=parts(heures, Td=5.0, Q=200.0), janvier_trois=parts(lambda G, Td, Q, Tc, C: heures(G, Td, Q, 20.0, 1.44), Td=5.0, Q=200.0), avril=parts(heures), formule_avril=parts(formule),
    G_connue=parts(heures, uG=2.0), Q_large=parts(heures, dQ=200.0), moitie_midi=parts(lambda *x: heures(*x, midi=0.5)))

# Une mesure qui divise par deux l’écart type d’une entrée : dispersion restante, et gain moyen sur le choix du forfait.
u = qmc.Sobol(5, rng=np.random.default_rng(2033)).random(2**12)
X = lois(u)
Y = heures(*X)
m = float(Y.mean())
z = np.linspace(-5, 5, 61)
w = np.exp(-z * z / 2)
w /= w.sum()


def sachant(i, valeurs, midi=1.0):
    r = []
    for v in valeurs:
        x = list(X)
        x[i] = np.full(len(Y), v)
        y = heures(*x, midi=midi)
        r.append([y.mean(), (y**2).mean()])
    return np.array(r).T


def apres(i, centre, u, midi=1.0):
    """Cloche : la mesure donne un centre tiré avec l’écart type u√3/2, et il reste u/2 autour."""
    e = sachant(i, centre + u * z, midi)
    return np.array([[(np.interp(np.clip(0.75**0.5 * a + 0.5 * z, -5, 5), z, l) * w).sum() for a in z] for l in e]), w


qs = 150 + 200 * (np.arange(40) + 0.5) / 40
cas = dict(G=apres(0, 40, 4), Q=(sachant(2, qs).reshape(2, 2, 20).mean(2), np.array([0.5, 0.5])), T_c=apres(3, 20, 0.5))
gain = lambda F, e, p: min(F, m) - float((p * np.minimum(F, e)).sum())
mesure = dict(
    avant=round(float(Y.std()), 1), apres={k: round(float((p * (e[1] - e[0] ** 2)).sum()) ** 0.5, 1) for k, (e, p) in cas.items()},
    moities_Q=[round(float(v), 1) for v in cas["Q"][0][0]],
    gains=[[F] + [round(100 * gain(F, e[0], p)) + 0 for e, p in cas.values()] for F in (12, 14, 16, 17, 18, 19, 20, 24)],
    sachant_Td=round(float((w * (lambda e: e[1] - e[0] ** 2)(sachant(1, 14 + 1.5 * z))).sum()) ** 0.5, 1))
# Bornes à l’euro : la borne basse de Q vaut 5,045 €, trop près d’un arrondi au dixième. La largeur, elle, est sûre au dixième.
def quantiles(y):
    a, b = np.quantile(y, [0.025, 0.975]).tolist()
    return [round(a), round(b), round(b - a, 1)]


grand = qmc.Sobol(5, rng=np.random.default_rng(2034)).random(2**18)
mesure["intervalles"] = dict(avant=quantiles(heures(*lois(grand))), G=quantiles(heures(*lois(grand, uG=2.0))), Q=quantiles(heures(*lois(grand, dQ=50.0))))

# Et si une part de la chaleur gratuite arrive jour et nuit ? Compteur moyen, puis valeur des mesures de G et de Q, forfait à 18 €.
etalement = []
for midi in (1.0, 0.9, 0.8, 0.5):
    m_ = float(heures(*X, midi=midi).mean())
    eq = sachant(2, qs, midi)[0].reshape(2, 20).mean(1)
    eg, p = apres(0, 40, 4, midi)
    etalement.append([round(100 * (1 - midi)), round(m_, 1)] + [round(100 * (min(18, m_) - v)) + 0 for v in (float((p * np.minimum(18, eg[0])).sum()), float(np.minimum(18, eq).mean()))])
mesure["etalement"] = etalement

# Une mesure de Q floue, comme celle de G : bruit choisi pour qu’il reste, en moyenne, un quart de la variance.
t, o = (np.arange(400) + 0.5) / 200 - 1, np.linspace(-6, 6, 1201)
fq = np.interp(250 + 100 * t, qs, sachant(2, qs)[0])


def flou(s):
    a = np.exp(-(((o[:, None] - t) / s) ** 2) / 2)
    p = a.sum(1)
    a /= p[:, None] + 1e-300
    return p / p.sum(), a @ fq, a @ t**2 - (a @ t) ** 2


g, d = 0.1, 3.0
for _ in range(30):
    s = (g + d) / 2
    p, _, reste_t = flou(s)
    g, d = (s, d) if p @ reste_t < 1 / 12 else (g, s)
p, eb, _ = flou(s)
mesure["Q_floue"] = round(100 * (18 - float(p @ np.minimum(18, eb))))

pts = [[40, 5, 200, 20, 1.44], [44, 14, 150, 20, 1.44], [36, 16, 340, 20, 1.44]]
trois = [[k, e, round(e * e / 3 / (e * e / 3 + k * k / 9), 6)] for k in (0, 1, 2, 3) for e in (0.5, 1, 2)]
print(json.dumps(dict(locales=locales, avril=avril, janvier=janvier, morris=screening, ishigami=ishigami, polynomes=polynomes, heure=heure, mesure=mesure, points=[p + [round(float(formule(*p)), 4), round(float(heures(*map(float, p))), 4)] for p in pts], trois=trois), indent=1, ensure_ascii=False))
