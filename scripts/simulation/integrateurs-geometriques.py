"""Valeurs de référence de la leçon « Conserver l’énergie pendant un million de pas ».

Écrites dans src/lib/simulateurs/references/integrateurs-geometriques.json par :
node scripts/verifier-code.mjs --ecrire integrateurs-geometriques
Positions et vitesses sont des nombres complexes (x + iy) : écriture distincte de celle du simulateur.
Unités : ua, an, masse du Soleil ; G = 4π². Écarts d’énergie en % de l’énergie de départ, sans son signe.
Oscillateur : 1 kg, 100 N/m, départ à 1 cm sans vitesse ; état (x ; v/10) en cm.
"""
import json
from cmath import phase
from math import degrees, hypot, log, pi, sqrt

import numpy as np
from scipy.integrate import solve_ivp

G = 4 * pi**2
sig = lambda v, n=3: float(f"{v:.{n}g}") + 0.0


# --- Une planète autour d’une étoile fixe -----------------------------------------------------------------------
def force(eps=0.0):
    vu, a = None, 0j

    def f(z):  # la dernière valeur est gardée : Verlet relit la force au même point
        nonlocal vu, a
        if z != vu:
            vu, a = z, -G * z / (abs(z) ** 2 + eps**2) ** 1.5
        return a

    return f


def energie(z, w, eps=0.0):
    return abs(w) ** 2 / 2 - G / sqrt(abs(z) ** 2 + eps**2)


def euler(a, z, w, h):
    return z + h * w, w + h * a(z)


def implicite(a, z, w, h):
    zz, ww = z + h * w, w
    for _ in range(60):  # point fixe : converge car h est petit devant la durée d’un tour
        avant = zz
        ww = w + h * a(zz)
        zz = z + h * ww
        if abs(zz - avant) < 1e-15:
            break
    return zz, ww


def rk4(a, z, w, h):
    k1, l1 = w, a(z)
    k2, l2 = w + h / 2 * l1, a(z + h / 2 * k1)
    k3, l3 = w + h / 2 * l2, a(z + h / 2 * k2)
    k4, l4 = w + h * l3, a(z + h * k3)
    return z + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4), w + h / 6 * (l1 + 2 * l2 + 2 * l3 + l4)


def verlet(a, z, w, h):
    m = w + h / 2 * a(z)
    zz = z + h * m
    return zz, m + h / 2 * a(zz)


def plus_loin(e):
    return complex(1 + e, 0), complex(0, 2 * pi * sqrt((1 - e) / (1 + e)))


CERCLE, ELLIPSE = plus_loin(0), plus_loin(0.5)


def suivre(m, depart, h, n, eps=0.0):
    """États, écarts d’énergie (%) après chaque pas."""
    a, (z, w) = force(eps), depart
    e0 = energie(z, w, eps)
    etats, ecarts = [(z, w)], [0.0]
    for _ in range(n):
        z, w = m(a, z, w, h)
        etats.append((z, w))
        ecarts.append(100 * (energie(z, w, eps) - e0) / abs(e0))
    return etats, ecarts


grand = lambda l: max(map(abs, l))
simulateur = []
for k, m in enumerate((euler, verlet, rk4)):
    for N in (50, 100, 200):
        s, e = suivre(m, ELLIPSE, 1 / N, 100 * N)
        for tours in (1, 10, 100):
            simulateur.append(dict(methode=k, pas=N, tours=tours, plusGrand=sig(grand(e[: tours * N + 1])), place=round(abs(s[tours * N][0] - 1.5), 3)))

cercle = []
for m, nom, N, annees in ((euler, "euler", 1000, (1, 2, 5, 10)), (euler, "euler", 10000, (1, 10)), (implicite, "implicite", 1000, (1, 2))):
    s, e = suivre(m, CERCLE, 1 / N, N * annees[-1])
    cercle += [dict(methode=nom, parAn=N, annees=a, distance=round(abs(s[a * N][0]), 3), ecart=round(e[a * N], 2)) for a in annees]
s, e = suivre(euler, CERCLE, 1e-4, 15_000)
un = next(i for i, v in enumerate(e) if v > 1) * 1e-4  # durée (an) pour gagner 1 %
milliards = 1000 / (1e-4 * un / 1000) / 1e9  # l’écart d’Euler dépend du produit pas × durée
s, _ = suivre(verlet, CERCLE, 1e-3, 100_000)
rayons = [abs(z) for z, _ in s]

# Coût égal : tours au bout desquels le plus grand écart de RK4 dépasse celui de Verlet
cout = []
for calculs, tours in ((200, 100), (400, 100), (800, 200), (1000, 400)):
    sv, ev = suivre(verlet, ELLIPSE, 1 / calculs, 100 * calculs if calculs == 400 else 3 * calculs)
    sr, er = suivre(rk4, ELLIPSE, 4 / calculs, tours * calculs // 4)
    v, n = grand(ev), calculs // 4
    croise = next(i for i, x in enumerate(er) if abs(x) > v) / n
    ligne = dict(calculs=calculs, verlet=sig(v), croisement=round(croise), rk4=[[t, sig(grand(er[: t * n + 1]))] for t in (1, 10, 100) if t <= tours])
    if calculs == 400:
        ligne["place"] = [[t, round(abs(sv[t * 400][0] - 1.5), 3), round(abs(sr[t * n][0] - 1.5), 3)] for t in (1, 10, 100)]
    cout.append(ligne)


# Le croisement dépend de l’orbite : 400 forces par tour, excentricités 0 à 0,8 ; 0 : avant la fin du premier tour
orbites = []
for exc, tours in ((0, 2), (0.2, 130), (0.5, 30), (0.8, 2)):
    v = grand(suivre(verlet, plus_loin(exc), 1 / 400, 1200)[1])
    er = suivre(rk4, plus_loin(exc), 1 / 100, 100 * tours)[1]
    orbites.append(dict(e=exc, tour=int(next(i for i, x in enumerate(er) if abs(x) > v) / 100 + (0.5 if exc in (0.2, 0.5) else 0))))
sv, sr = suivre(verlet, ELLIPSE, 1 / 400, 400 * 25)[0], suivre(rk4, ELLIPSE, 1 / 100, 100 * 25)[0]
placeCroisement = next(t for t in range(2, 25) if abs(sr[100 * t][0] - 1.5) > abs(sv[400 * t][0] - 1.5))


# Ordre élevé : symplectique d’ordre 4 (Suzuki, cinq pas de Verlet) et DOP853 (ordre 8, pas variable)
def suzuki(a, z, w, h):
    g = 1 / (4 - 4 ** (1 / 3))
    for k in (g, g, 1 - 4 * g, g, g):
        z, w = verlet(a, z, w, k * h)
    return z, w


def f(t, u):
    q = -G / (u[0] * u[0] + u[1] * u[1]) ** 1.5
    return u[2], u[3], q * u[0], q * u[1]


def dop(tolerance):
    """1 000 tours, en deux morceaux pour lire la place après 100 tours."""
    z, w = ELLIPSE
    u, t, ecart, appels, place = [z.real, z.imag, w.real, w.imag], [], [], 0, None
    for de, a in ((0, 100), (100, 1000)):
        s = solve_ivp(f, (de, a), u, method="DOP853", rtol=tolerance, atol=tolerance)
        x, y, vx, vy = s.y
        en = (vx**2 + vy**2) / 2 - G / np.hypot(x, y)
        t, ecart, appels, u = np.append(t, s.t), np.append(ecart, 100 * np.abs(en / (-G / 2) - 1)), appels + s.nfev, s.y[:, -1]
        place = place or float(hypot(u[0] - 1.5, u[1]))
    return dict(methode="dop853", tolerance=tolerance, forces=round(appels / 1000, -1), ecarts=[[n, sig(float(ecart[t <= n].max()), 1)] for n in (1, 10, 100, 1000)], place=sig(place, 1))


eleve = []
for nom, m, n in (("verlet", verlet, 400), ("suzuki", suzuki, 80)):  # 400 forces par tour
    s, e = suivre(m, ELLIPSE, 1 / n, 1000 * n)
    eleve.append(dict(methode=nom, forces=400, ecarts=[[t, sig(grand(e[: t * n + 1]), 2)] for t in (1, 10, 100, 1000)], place=sig(abs(s[100 * n][0] - 1.5), 2)))
eleve += [dop(1e-6), dop(1e-8)]


# Orientation de l’ellipse (vecteur de Laplace), après 100 tours de Verlet, 100 pas par tour
def axe(z, w):
    L = (z.conjugate() * w).imag
    return degrees(phase(-(-1j * w * L / G - z / abs(z))))


s, e = suivre(verlet, ELLIPSE, 0.01, 10_000)
rosette = dict(angle=round(axe(*s[-1])), planete=round(degrees(phase(s[-1][0]))), place=round(abs(s[-1][0] - 1.5), 2), plusGrand=round(grand(e), 2))


def pas_variable(symetrique, tours, depart=ELLIPSE, regle=0.005):
    """Pas proportionnel à la distance ; version naïve, ou produit des deux pas voisins égal au carré de la règle."""
    a, (z, w), t, n, mx, sortie, reste = force(), depart, 0.0, 0, 0.0, [], list(tours)
    e0, h = energie(z, w), regle * abs(z)
    while reste:
        if n:
            h = (regle * abs(z)) ** 2 / h if symetrique else regle * abs(z)
        z, w = verlet(a, z, w, h)
        t, n = t + h, n + 1
        mx = max(mx, 100 * abs((energie(z, w) - e0) / e0))
        if t >= reste[0]:
            sortie.append([reste.pop(0), n, sig(mx, 2)])
    return sortie


variable = dict(naif=pas_variable(False, (1, 10, 100, 1000)), symetrique=pas_variable(True, (1, 10, 100, 1000)))

# Comète : au plus près à 0,01 ua ; puis force adoucie
COMETE = plus_loin(0.99)
s, e = suivre(verlet, COMETE, 1e-3, 600)
i = next(k for k, x in enumerate(e) if abs(x) > 1000)
comete = dict(vitesse=round(2 * pi * sqrt(1.99 / 0.01), 1), distance=round(abs(s[600][0]), 1), fois=round(e[-1] / 100), presque=round(min(abs(z) for z, _ in s), 3))

comete["symetrique"] = [dict(regle=k, plusGrand=pas_variable(True, (1, 10), COMETE, k)[-1][2]) for k in (0.005, 0.001)]


def retour(depart, eps, h):
    """Angle (degrés) et instant du retour au plus loin, après un tour, et plus grand écart d’énergie."""
    s, e = suivre(verlet, depart, h, round(1.1 / h), eps)
    r = [abs(z) for z, _ in s]
    k = next(k for k in range(len(r) // 2, len(r) - 1) if r[k] > r[k - 1] and r[k] >= r[k + 1])
    return dict(eps=eps, h=h, angle=round(degrees(phase(s[k][0]))), plusGrand=sig(grand(e), 2), fin=round(abs(e[-1]), 2))


adoucie = [retour(COMETE, 0.1, 1e-3), retour(COMETE, 0.1, 1e-4), retour(ELLIPSE, 0.1, 1e-3)]


# --- Plusieurs corps --------------------------------------------------------------------------------------------
def corps(m, distances):
    z = [0j] + [complex(d) for d in distances]
    w = [0j] + [1j * sqrt(G / d) for d in distances]
    M = sum(m)
    cz, cw = sum(a * b for a, b in zip(m, z)) / M, sum(a * b for a, b in zip(m, w)) / M
    return [a - cz for a in z], [a - cw for a in w]


def attirer(m, z, oubli):
    a = [0j] * len(m)
    for i in range(len(m)):
        for j in range(i):
            d = z[j] - z[i]
            q = G * d / abs(d) ** 3
            a[i] += m[j] * q
            if not (oubli and j == 0):
                a[j] -= m[i] * q
    return a


def bilan(m, z, w):
    e = sum(p * abs(v) ** 2 / 2 for p, v in zip(m, w)) - sum(G * m[i] * m[j] / abs(z[i] - z[j]) for i in range(len(m)) for j in range(i))
    return e, abs(sum(p * v for p, v in zip(m, w))), sum(p * (a.conjugate() * v).imag for p, a, v in zip(m, z, w))


def simuler(m, z, w, h, n, oubli=False, garde=1):
    a, etats = attirer(m, z, oubli), [(z, w)]
    w = [v + h / 2 * q for v, q in zip(w, a)]
    for k in range(1, n + 1):  # vitesses décalées d’un demi-pas, ramenées à l’instant k quand l’état est gardé
        z = [p + h * v for p, v in zip(z, w)]
        a = attirer(m, z, oubli)
        if k % garde == 0:
            etats.append((z, [v + h / 2 * q for v, q in zip(w, a)]))
        w = [v + h * q for v, q in zip(w, a)]
    return etats


m3 = [1.0, 0.001, 0.0003]
trois = []
for oubli in (False, True):
    z, w = corps(m3, [5.2, 9.5])
    e0, _, l0 = bilan(m3, z, w)
    s = simuler(m3, z, w, 0.05, 20_000, oubli, 20)
    b = [bilan(m3, *u) for u in s]
    p1 = 0.001 * sqrt(G / 5.2)
    trois.append(dict(oubli=oubli, energie=sig(100 * max(abs(x[0] / e0 - 1) for x in b), 2), impulsion=round(max(x[1] for x in b) / p1, 3), moment=round(100 * max(abs(x[2] / l0 - 1) for x in b), 3), etoile=round(max(abs(u[0][0]) for u in s), 3)))

# Euler sur les trois corps, 100 ans : la quantité de mouvement ne voit pas l’erreur de pas
z, w = corps(m3, [5.2, 9.5])
e0, _, l0 = bilan(m3, z, w)
for _ in range(2000):
    a = attirer(m3, z, False)
    z, w = [p + 0.05 * v for p, v in zip(z, w)], [v + 0.05 * q for v, q in zip(w, a)]
e1, q1, l1 = bilan(m3, z, w)
troisEuler = dict(impulsion=round(q1, 9), moment=round(100 * (l1 / l0 - 1)), energie=round(100 * abs(e1 / e0 - 1)))

# Chaos : seule la croissance de l’écart est robuste. L’année où il atteint 1 ua change avec le pas et le départ :
# on n’écrit que la plage de la carte, et si toutes les dates trouvées y tombent.
dates, debut, energies = [], [], []
for h, duree in ((0.002, 25), (0.001, 35)):
    m = [1.0, 0.01, 0.01]
    z, w = corps(m, [1, 1.4])
    e0, n = bilan(m, z, w)[0], round(duree / h)
    A = simuler(m, z, w, h, n, garde=10)
    for dx in (1e-9, -1e-9):
        B = simuler(m, [z[0], z[1] + dx, z[2]], w, h, n, garde=10)
        ecart = [max(abs(p - q) for p, q in zip(a[0], b[0])) for a, b in zip(A, B)]
        debut.append(next(i for i, d in enumerate(ecart) if d > 1e-6) * 10 * h)
        dates.append(next(i for i, d in enumerate(ecart) if d > 1) * 10 * h)
        if h == 0.001:
            energies.append(100 * max(abs(bilan(m, *u)[0] / e0 - 1) for u in A + B))
chaos = dict(annees150km=[7, 8], tient150km=all(7 < d < 8 for d in debut), annees1ua=[19, 35], tient1ua=all(19 < d < 35 for d in dates), energie35ans=round(max(energies), 1))


# --- Oscillateur, par matrices : état (x ; v/10), z = 10·h --------------------------------------------------------
def matrices(z):
    I, J = np.eye(2), np.array([[0, 1], [-1, 0]])
    pousse, glisse = lambda k: np.array([[1, 0], [-k * z, 1]]), lambda k: np.array([[1, k * z], [0, 1]])
    J2 = J @ J
    return dict(euler=I + z * J, implicite=np.linalg.inv(I - z * J), rk4=I + z * J + z**2 / 2 * J2 + z**3 / 6 * J2 @ J + z**4 / 24 * J2 @ J2,
                symplectique=glisse(1) @ pousse(1), verlet=pousse(0.5) @ glisse(1) @ pousse(0.5))


aires = {str(z): {k: round(float(np.linalg.det(M)), 6) for k, M in matrices(z).items()} for z in (0.1, 0.5)}
osc = []
for z in (0.1, 1.0, 1.9, 2.1):
    M, u, taille, voisine = matrices(z)["verlet"], np.array([1.0, 0.0]), [], []
    for _ in range(round(30 / z)):
        u = M @ u
        taille.append(u @ u)
        voisine.append(u[1] ** 2 + (1 - z**2 / 4) * u[0] ** 2)
    osc.append(dict(z=z, min=round(min(taille), 3), max=sig(max(taille)), voisine=round(max(voisine) - min(voisine), 6) + 0.0 if z < 2 else None, r=sig(sqrt(taille[-1]))))
def apres(nom, z, n):
    return float(np.sum((np.linalg.matrix_power(matrices(z)[nom], n) @ [1, 0]) ** 2))


oscillateur = dict(euler3s=round(apres("euler", 0.1, 300), 2), euler3sDemi=round(apres("euler", 0.05, 600), 2), implicite3s=round(apres("implicite", 0.1, 300), 4), verlet=osc)

print(json.dumps(dict(
    simulateur=simulateur, cercle=cercle, unPourCent=dict(annees=round(un, 2), milliards=round(milliards, 1)),
    cercleVerlet=dict(ecart=sig(max(abs(x - 1) for x in rayons), 2)), cout=cout, orbites=orbites, placeCroisement=placeCroisement, eleve=eleve, rosette=rosette, variable=variable, comete=comete,
    adoucie=adoucie, trois=trois, troisEuler=troisEuler, chaos=chaos, aires=aires, oscillateur=oscillateur,
    unites=dict(GM=round(1.32712440041e20 * (365.25 * 86400) ** 2 / 149597870700**3, 3), quatrePi2=round(G, 3), energie=round(-G / 2, 2), vitesse=round(2 * pi * 149597870.7 / (365.25 * 86400), 1)),
), indent=1))
