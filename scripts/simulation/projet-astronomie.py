"""Valeurs de référence de la leçon « Système planétaire ».

Écrites dans src/lib/simulateurs/references/projet-astronomie.json par :
node scripts/verifier-code.mjs --ecrire projet-astronomie
Écriture distincte de celle du simulateur : tableaux 3 × n, référence par DOP853 (tolérance 1e-12), Mercure seule en
nombres complexes. Les calculs de 100 à 1 000 ans (ordre 4, 1 600 pas par an) sont refaits en TypeScript dans
projet-astronomie.test.ts : ils prendraient plusieurs minutes ici.
Trop longs pour ce script et pour le test (plus de 20 secondes en tout) : calculés à part le 24 décembre 2026, avec le moteur de
src/lib/simulateurs/lecons/projet-astronomie.ts (« avancer »), et comparés au JPL (DE441, vu du Soleil) tous les 10 jours :
- Newton, ordre 4, passage de Mercure à 0,1° : 417,0 ans (800 pas par an), 438,5 (1 600), 439,7 (3 200), 466,9 (3 200, neuf décimales) ;
- Newton, ordre 4, 1 600 pas par an, pires écarts en 1 000 ans : Mercure 0,229°, Vénus 0,0498°, Terre-Lune 0,0223°, Mars 0,0131° ;
- relativité, RK4, 16 000 pas par an, pires écarts en 1 000 ans : Mercure 0,0008° (0,0022° à 8 000 pas), Vénus 0,0002°, Terre-Lune 0,0454°, Mars 0,0002° ;
- DOP853, 100 ans, contre l’ordre 4 à 3 200 pas par an : 0,0003° à la tolérance 1e-12 ; à 1e-11, écart au JPL de 0,0101° en 2100 (code/jpl.py modifié) ;
- ordre 4 avec somme compensée (Kahan) ou non, 1 600 pas par an, 440 ans : de l’ordre de 1e-7° (Mercure 5e-8°) ;
- Lune : effet quadrupolaire moyen sur le point Terre-Lune, a −= 3/4·µ(1 − µ)·s²·G·M/d⁵·r, avec µ = 1/82,30057 et s = 384 399 km,
  ajouté à la relativité (RK4, 8 000 pas par an) : la Terre-Lune reste sous 0,0001° en 100 ans, une date tous les 10 ans.
Unités : ua, an (365,25 jours). Angles en degrés, vus du Soleil. Aucune valeur chaotique : tout dure 100 ans au plus.
Données : JPL Horizons, DE441, consulté le 24 décembre 2026 ; centre de masse du Système solaire, écliptique J2000.
"""
import json
from math import log10, pi, sqrt

import numpy as np
from scipy.integrate import solve_ivp

AN, UA = 365.25, 149597870.7
GM = np.array([132712440041.279, 22031.868551, 324858.592, 403503.235625, 42828.375816, 126712764.1, 37940584.8418, 5794556.4, 6836527.10058])
GM *= (86400 * AN) ** 2 / UA**3
X = np.array([  # ua
    [-0.0071371792, -0.0027959975, 0.0002062985],
    [-0.1372307845, -0.4500836156, -0.0243920085],
    [-0.7254394755, -0.0354503057, 0.0412204805],
    [-0.1842959633, 0.9644233550, 0.0002051592],
    [1.3835787426, -0.0162123156, -0.0342613643],
    [3.9940399820, 2.9357801095, -0.1015789781],
    [6.3992716804, 6.5671936194, -0.3688701277],
    [14.4247194352, -13.7371174663, -0.2379353893],
    [16.8049097889, -24.9945588868, 0.1274291784]])
V = AN * np.array([  # ua/jour, converties en ua/an
    [0.000005378460, -0.000007406916, -0.000000094343],
    [0.021371774128, -0.006455396660, -0.002487957758],
    [0.000803495976, -0.020302625618, -0.000323545859],
    [-0.017197730595, -0.003171318777, -0.000000070101],
    [0.000676877981, 0.015179841175, 0.000301557420],
    [-0.004562935066, 0.006435799094, 0.000075485177],
    [-0.004286973414, 0.003882908782, 0.000102853506],
    [0.002683484052, 0.002665288980, -0.000024866406],
    [0.002584652719, 0.001769493904, -0.000096003958]])
# 1er janvier 2020 à 12 h (TDB), depuis le Soleil
JPL2020 = np.array([
    [-0.0521990, -0.4618769, -0.0329535],
    [0.7223569, 0.0625836, -0.0408264],
    [-0.1749262, 0.9675872, -0.0000440],
    [-1.3159350, -0.8909607, 0.0136177],
    [0.5298592, -5.2004635, 0.0097451],
    [3.7996744, -9.2870476, 0.0102182],
    [16.2243571, 11.3805556, -0.1678681],
    [29.2431405, -6.3656446, -0.5429387],
])
N = 9
C2 = (299792.458 * 86400 * AN / UA) ** 2
sig = lambda v, n=3: float(f"{v:.{n}g}") + 0.0


def attraction(x):  # x : 3 × n
    d = x[:, None, :] - x[:, :, None]
    r2 = (d * d).sum(0)
    r2.flat[:: x.shape[1] + 1] = 1
    return (d / (r2 * np.sqrt(r2))) @ GM


def pentes(relativite):
    def f(t, u):
        x, v = u[:27].reshape(3, N), u[27:].reshape(3, N)
        a = attraction(x)
        if relativite:  # terme du Soleil, premier ordre
            r, w = x[:, 1:] - x[:, :1], v[:, 1:] - v[:, :1]
            d = np.sqrt((r * r).sum(0))
            a[:, 1:] += GM[0] / (C2 * d**3) * ((4 * GM[0] / d - (w * w).sum(0)) * r + 4 * (r * w).sum(0) * w)
        return np.concatenate((u[27:], a.ravel()))

    return f


DEPART = np.concatenate((X.T.ravel(), V.T.ravel()))


def dop(temps, relativite=False):
    s = solve_ivp(pentes(relativite), (0, temps[-1]), DEPART, method="DOP853", rtol=1e-12, atol=1e-12, t_eval=temps)
    return [c[:27].reshape(3, N) for c in s.y.T]


def ecart(x, y):
    p, q = x[:, 1:] - x[:, :1], y[:, 1:] - y[:, :1]
    p, q = p / np.sqrt((p * p).sum(0)), q / np.sqrt((q * q).sum(0))
    return np.degrees(2 * np.arcsin(np.sqrt(((p - q) ** 2).sum(0)) / 2))


# --- Trois méthodes : états dans une liste [x, v, a] -------------------------------------------------------------
def verlet(e, h):
    e[1] = e[1] + h / 2 * e[2]
    e[0] = e[0] + h * e[1]
    e[2] = attraction(e[0])
    e[1] = e[1] + h / 2 * e[2]


def rk4(e, h):
    x, v, a = e
    k, somme_x, somme_v = (v, a), v, a
    for c, poids in ((h / 2, 2), (h / 2, 2), (h, 1)):
        k = (v + c * k[1], attraction(x + c * k[0]))
        somme_x, somme_v = somme_x + poids * k[0], somme_v + poids * k[1]
    e[0], e[1] = x + h / 6 * somme_x, v + h / 6 * somme_v
    e[2] = attraction(e[0])


g = 1 / (4 - 4 ** (1 / 3))


def ordre4(e, h):
    for p in (g, g, 1 - 4 * g, g, g):
        verlet(e, p * h)


def suivre(methode, par_an, ans, tous):
    e = [X.T.copy(), V.T.copy(), attraction(X.T)]
    sortie = []
    for i in range(1, round(par_an * ans) + 1):
        methode(e, 1 / par_an)
        if i % tous == 0:
            sortie.append(e[0])
    return sortie


temps = np.arange(1, 501) / 50
juste = dop(temps)
ordre = []
for nom, m in (("verlet", verlet), ("rk4", rk4), ("ordre4", ordre4)):
    e = [ecart(suivre(m, n, 1, n)[-1], juste[49])[0] for n in (100, 200, 400)]
    ordre.append(dict(methode=nom, mercure=[sig(v, 2) for v in e], rapports=[round(e[0] / e[1]), round(e[1] / e[2])]))

duel = []  # 2 000 forces par an, plus grand écart depuis le départ, un relevé tous les 0,02 an
for nom, m, par_an in (("verlet", verlet, 2000), ("rk4", rk4, 500), ("ordre4", ordre4, 400)):
    e = np.array([ecart(x, y) for x, y in zip(suivre(m, par_an, 10, par_an // 50), juste)])
    duel.append(dict(methode=nom, mercure1=sig(e[:50, 0].max(), 2), mercure10=sig(e[:, 0].max(), 2), terre10=sig(e[:, 2].max(), 2)))

P = np.vstack([[0, 0, 0], JPL2020]).T
newton, relatif = (ecart(dop([20.0], r)[0], P) for r in (False, True))
jpl = dict(newton=[round(float(v), 4) for v in newton], relativite=[round(float(v), 4) for v in relatif])


# --- Mercure seule, dans son plan : x + iy -----------------------------------------------------------------------
A, E = 0.38709927, 0.20563593
MU = GM[0] + GM[1]


def seule(methode, jours, ans):
    f = lambda z: -MU * z / abs(z) ** 3
    z, w = complex(A * (1 + E), 0), complex(0, sqrt(MU * (1 - E) / (A * (1 + E))))
    e0, haut = -MU / (2 * A), 0.0
    h = jours * (1, 4, 5)[methode] / AN
    parts = (1,) if methode == 0 else (g, g, 1 - 4 * g, g, g)
    for _ in range(round(ans / h)):
        if methode == 1:
            k1, l1 = w, f(z)
            k2, l2 = w + h / 2 * l1, f(z + h / 2 * k1)
            k3, l3 = w + h / 2 * l2, f(z + h / 2 * k2)
            k4, l4 = w + h * l3, f(z + h * k3)
            z, w = z + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4), w + h / 6 * (l1 + 2 * l2 + 2 * l3 + l4)
        else:
            for p in parts:
                w += p * h / 2 * f(z)
                z += p * h * w
                w += p * h / 2 * f(z)
        en = abs(w) ** 2 / 2 - MU / abs(z)
        haut = max(haut, abs(en / e0 - 1))
    return dict(methode=methode, jours=jours, ans=ans, energie=sig(100 * haut), taille=round(-MU / (2 * en), 4), x=round(z.real, 3), y=round(z.imag, 3))


simulateur = [seule(m, j, t) for m, j, t in ((0, 1, 1), (1, 1, 1), (2, 1, 1), (0, 2, 1), (2, 4, 1), (0, 1, 100), (2, 1, 100), (0, 4, 100), (1, 1, 20))]

horizon = dict(
    retard=[[m, sig(0.1 / (540 * m / (UA * 1000)), 2)] for m in (150000, 1500, 15)],
    chaos=[[m, round(10 * log10(UA * 1000 / m), 1)] for m in (150, 15, 1.5)],
)
unites = dict(gm=round(float(GM[0]), 4), quatrePi2=round(4 * pi**2, 4), limiteKm=sig(np.radians(0.1) * UA, 3))
print(json.dumps(dict(ordre=ordre, duel=duel, jpl=jpl, simulateur=simulateur, horizon=horizon, unites=unites), indent=1))
