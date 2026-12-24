"""Référence de la leçon « Coupler plusieurs physiques et plusieurs échelles » : imprime un JSON.
Unités : °C, W, J, s, mm pour la fente ; minutes pour le découpage. Pièce, eau et support sont inventés."""
import json

import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import expm
from scipy.optimize import brentq
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

ALPHA, L, H0, G0, EAU = 12e-6, 200, 0.2, 1.5, 20


def fente(T, sens=1, alpha=ALPHA):
    return H0 + sens * alpha * L * (T - EAU)


def echange(T, sens=1, alpha=ALPHA, g0=G0):
    return g0 * (fente(T, sens, alpha) / H0) ** 3


def equilibre(P, sens=1, surface=0.0, **k):
    haut = EAU + P / k.get("g0", G0) if sens > 0 else EAU + H0 / (4 * ALPHA * L)
    return brentq(lambda T: P - echange(T, sens, **k) * (1 + surface * (T - EAU)) * (T - EAU), EAU, haut, xtol=1e-13)


def gain(P):
    T = equilibre(P)
    return 3 * ALPHA * L * (T - EAU) / fente(T)


def tours(P, omega=1.0, depart=20.0, n=60):
    T, suite = depart, []
    for _ in range(n):
        T += omega * (EAU + P / echange(T) - T)
        suite.append(T)
    return suite


def arret(P, omega, depart=20.0, tol=0.01):
    """Tours avant que T bouge de moins de `tol`, et erreur à ce moment."""
    T = depart
    for n in range(1, 1000):
        d = omega * (EAU + P / echange(T) - T)
        T += d
        if abs(d) < tol:
            return n, abs(T - equilibre(P)), P - echange(T) * (T - EAU)


def newton(P, depart=20.0, n=9):
    T, H, suite = depart, H0, []
    for _ in range(n):
        G = G0 * (H / H0) ** 3
        d = np.linalg.solve([[G, 3 * G / H * (T - EAU)], [-ALPHA * L, 1]], [P - G * (T - EAU), H0 + ALPHA * L * (T - EAU) - H])
        T, H = T + d[0], H + d[1]
        suite.append(T)
    return suite


def viscosite(T):
    """Eau liquide à 0,1 MPa, en mPa·s : IAPWS SR6-08(2011), équation 7, de −20 à 110 °C."""
    return sum(a * ((T + 273.15) / 300) ** b for a, b in ((280.68, -1.9), (511.45, -7.7), (61.131, -19.6), (0.45903, -40.0))) / 1000


def visqueux(P=300, a=1.0, g=1.0, bouge=1):
    """Équilibre et gain si l'échange suit aussi la viscosité de l'eau à la température T ; `bouge` = 0 : fente fixe."""
    G = lambda T: g * G0 * ((H0 + bouge * a * ALPHA * L * (T - EAU)) / H0) ** 3 * viscosite(EAU) / viscosite(T)
    T, d = brentq(lambda T: G(T) * (T - EAU) - P, EAU, 110, xtol=1e-13), 1e-3
    return T, (T - EAU) * (G(T + d) - G(T - d)) / (2 * d) / G(T), G


def tours_visqueux(omega, tol=0.01):
    T, G = 20.0, visqueux()[2]
    for n in range(1, 1000):
        d = omega * (EAU + 300 / G(T) - T)
        T += d
        if abs(d) < tol:
            return [n, round(T, 1)]


def bloc_ferme(P, T, n=40):
    """Un seul bloc, fente qui se ferme, en partant de T et de la fente qui lui correspond."""
    H = fente(T, -1)
    for _ in range(n):
        G = G0 * (H / H0) ** 3
        d = np.linalg.solve([[G, 3 * G / H * (T - EAU)], [ALPHA * L, 1]], [P - G * (T - EAU), H0 - ALPHA * L * (T - EAU) - H])
        T, H = T + d[0], H + d[1]
    return T


regime = {}
for P in (100, 300):
    T = equilibre(P)
    regime[P] = dict(T=round(T, 2), dilatation=round(ALPHA * L * (T - EAU), 4), H=round(fente(T), 4), G=round(echange(T), 2), gain=round(gain(P), 3),
                     sans_retour=round(EAU + P / G0, 1), surface_seule=round(equilibre_surface := brentq(lambda T: P - G0 * (1 + 2 * ALPHA * (T - EAU)) * (T - EAU), 20, 300), 1),
                     avec_surface=round(equilibre(P, surface=2 * ALPHA), 2), tours=[round(t, 1) for t in tours(P)][:8], fin=[round(t, 1) for t in tours(P, n=400)][-2:])
seuil = brentq(lambda P: gain(P) - 1, 100, 300)
fermer = dict(Pmax=round(G0 * H0 / (4 * ALPHA * L) * 27 / 64, 2), T10=round(equilibre(10, -1), 1), H10=round(fente(equilibre(10, -1), -1), 3), limite=round(EAU + H0 / (4 * ALPHA * L), 1))
froid, chaud = equilibre(10, -1), brentq(lambda T: 10 - echange(T, -1) * (T - EAU), 41, 100, xtol=1e-13)
fermer.update(T10_haut=round(chaud, 1), gains=[round(3 * ALPHA * L * (T - EAU) / fente(T, -1), 2) for T in (froid, chaud)], bloc={d: round(bloc_ferme(10, d), 1) for d in (20, 60)})
visc = dict(rapport=round(viscosite(20) / viscosite(equilibre(300)), 2), valeurs=[round(viscosite(T), 2) for T in (20, equilibre(300))], T=round(visqueux()[0], 1), H=round(fente(visqueux()[0]), 3), gain=round(visqueux()[1], 2),
            fente_fixe=round(visqueux(bouge=0)[0], 1), seuil=round(brentq(lambda P: visqueux(P)[1] - 1, 20, 300)), demi=tours_visqueux(0.5), extremes=[round(visqueux(a=k, g=k)[0], 1) for k in (1.1, 0.9)])
conduction = round(50 / (7850 * 0.2) / 0.2, 2)  # W/K d'un bout à l'autre, 1 kg d'acier sur 200 mm
sensible = dict(alpha=[round(equilibre(300, alpha=k * ALPHA), 1) for k in (0.9, 1.1)], echange=[round(equilibre(300, g0=k * G0), 1) for k in (0.9, 1.1)],
                extremes=[round(equilibre(300, g0=a * G0, alpha=b * ALPHA), 1) for a, b in ((1.1, 1.1), (0.9, 0.9))])

relaxe = {str(w): [arret(300, w)[0], round(arret(300, w)[1], 4), round(arret(300, w)[2], 2)] for w in (0.8, 0.5, 0.2, 0.05)}
relaxe_100 = [arret(100, 1.0)[0], round(arret(100, 1.0)[1], 4)]
suite_demi = [round(t, 2) for t in tours(300, 0.5, n=6)]
suite_newton = [round(t, 2) for t in newton(300, n=8)]


# --- La même pièce dans le temps : 500 J/K, de 0 à 300 s
def transitoire(P, sens, tf, h, mode, C=500.0, tol=1e-3):
    sol = solve_ivp(lambda t, y: [(P - echange(y[0], sens) * (y[0] - EAU)) / C], (0, tf), [20.0], method="Radau", rtol=1e-10, atol=1e-10, dense_output=True)
    T, n, pire = 20.0, 0, 0.0
    for k in range(round(tf / h)):
        passe = lambda X: (C * T + h * (P + EAU * echange(X, sens))) / (C + h * echange(X, sens))
        X = passe(T) if mode == "un" else T
        n += mode == "un"
        while mode != "un":
            if mode == "bloc":
                G = echange(X, sens)
                pente = 3 * sens * ALPHA * L * G / fente(X, sens)
                d = (h * (P - G * (X - EAU)) - C * (X - T)) / (C + h * (G + pente * (X - EAU)))
            else:
                d = passe(X) - X
            X, n = X + d, n + 1
            if abs(d) < tol:
                break
        T = X
        pire = max(pire, abs(T - sol.sol((k + 1) * h)[0]))
    return [round(float(pire), 2), n]


temps = {f"{P} {sens} {h}": {m: transitoire(P, sens, tf, h, m) for m in ("un", "tours", "bloc")} for P, sens, tf, h in ((300, 1, 300, 15), (300, 1, 300, 2.5), (10, -1, 600, 60))}
pas_max = 2 * 500 / (echange(equilibre(300)) * (gain(300) - 1))


# --- Pièce et eau collées : même température, un tour par pas
def contact(C2, h, ordre, C1=500.0, P=300.0, duree=60):
    T, F, sortie = 20.0, 0.0, [20.0]
    for _ in range(round(duree / h)):
        if ordre == 0:
            neuf = T + h * (P - F) / C1
            F = C2 * (neuf - T) / h
        else:
            neuf = T + h * F / C2
            F = P - C1 * (neuf - T) / h
        T = neuf
        sortie.append(T)
    return sortie


simulateur = [dict(eau=C2, pas=h, ordre=o, debut=[round(t + 3e-9, 4) for t in contact(C2, h, o)[:7]], exact=round(20 + 300 * 60 / (500 + C2), 2)) for C2 in (250, 500, 1000, 2000) for h in (10, 5, 1) for o in (0, 1)]


def bilan(h, tours_, part=1.0):
    T, F = 20.0, 0.0
    for _ in range(60 // h):
        for _ in range(tours_):
            neuf = T + h * (300 - part * F) / 500
            F = 250 * (neuf - T) / h
        T = neuf
    return [round(T, 2), round(750 * (T - 20) - 18000) + 0]


bilans = {f"{h} {n} {p}": bilan(h, n, p) for h in (10, 5) for n, p in ((1, 1.0), (60, 1.0), (60, 0.9))}


def contact_imparfait(K, h):
    """Contact de K W/K, pièce explicite puis eau implicite : ce que chaque pas fait à une erreur (avec son signe)."""
    def pas(z):
        T1 = z[0] - h * z[2] / 500
        T2 = (z[1] + h * K / 1000 * T1) / (1 + h * K / 1000)
        return [T1, T2, K * (T1 - T2)]
    v = np.linalg.eigvals(np.array([pas(e) for e in np.eye(3)]).T).real
    return round(float(v.min()), 2)


imparfait = {str(h): contact_imparfait(2000, h) for h in (10, 1, 0.5)}

# --- Découpage : pièce 500 J/K, support 2 000 J/K, contact 20 W/K, eau 6 W/K, chauffage 300 W ; écarts avec l'eau, en minutes
E, S = np.array([[-0.72, 0], [0, 0]]), np.array([[-2.4, 2.4], [0.6, -0.6]])
M, b, fin, I = E + S, np.array([36.0, 0]), np.array([50.0, 50.0]), np.eye(2)
exact = lambda t: fin - expm(M * t) @ fin


def avancer(methode, h, tf=5, contact=1, suite=None):
    u, C = np.zeros(2), contact * S
    e, s, d = expm(h * E), expm(h * C), expm(h / 2 * E)
    for _ in range(round(tf / h)):
        if methode == "simple":
            u = fin + s @ e @ (u - fin)
        elif methode == "symetrique":
            u = fin + d @ s @ d @ (u - fin)
        elif methode == "implicite":
            u = np.linalg.solve(I - h * M, u + h * b)
        elif methode == "trapezes":
            u = np.linalg.solve(I - h / 2 * M, (I + h / 2 * M) @ u + h * b)
        elif methode == "trois":
            u = s @ e @ (u + h * b)
        if suite is not None:
            suite.append(u)
    return u


PAS = (1, 0.5, 0.25, 0.125)
decoupage = {m: [round(max(abs(avancer(m, h) - exact(5))), 4) for h in PAS] for m in ("simple", "symetrique", "implicite", "trapezes")}


def pire(methode, h, tf=10):
    """Le plus grand écart de tout l'essai, pièce ou support, relevé à la fin de chaque pas."""
    avancer(methode, h, tf, suite=(l := []))
    return round(max(float(np.max(np.abs(u - exact((k + 1) * h)))) for k, u in enumerate(l)), 3)


pires = {m: [pire(m, h) for h in PAS] for m in decoupage}
fort = [round(float(np.max(np.abs(avancer("symetrique", h, contact=100) - fin + expm(5 * (E + 100 * S)) @ fin))), 2) for h in PAS]
courbe = dict(exact=[[round(v, 3) for v in exact(t / 4)] for t in range(41)])
un_pas = dict(ensemble=[round(v, 2) for v in exact(1)], eau_contact=[round(v, 2) for v in fin * 0 + expm(S) @ (fin - expm(E) @ fin)], contact_eau=[round(v, 2) for v in (fin - expm(E) @ fin)])
faux_equilibre = [round(avancer("trois", h, 200)[0], 1) for h in PAS[:3]]


def sous_pas(somme, H=1.0, m=4, tf=10):
    u, dt, cede, recu = np.zeros(2), H / m * 60, 0.0, 0.0
    for _ in range(round(tf / H)):
        q = 0.0
        for _ in range(m):
            F = 20 * (u[0] - u[1])
            u[0] += dt * (300 - 6 * u[0] - F) / 500
            q += F * dt
        r = q if somme else F * m * dt
        u[1] += r / 2000
        cede, recu = cede + q, recu + r
    return [round(u[0], 1), round(u[1], 1), round(cede / 1000, 1), round(recu / 1000, 1)]


sous = dict(exact=[round(v, 1) for v in exact(10)], somme=sous_pas(True), dernier=sous_pas(False), limites=[round(120 / 3.12), round(120 / 0.6)])

# --- Deux grilles sur 200 mm × 50 mm : cinq cases côté eau, quatre côté pièce ; flux en kW/m²
flux = np.array([78.0, 38, 19, 10, 5])
ce, cp = np.arange(6) * 40.0, np.arange(5) * 50.0
part = np.maximum(0, np.minimum(cp[1:, None], ce[1:]) - np.maximum(cp[:-1, None], ce[:-1])) / 50
lu = np.interp((cp[1:] + cp[:-1]) / 2, (ce[1:] + ce[:-1]) / 2, flux)
grilles = dict(flux=[round(v) for v in flux.tolist()], lu=[round(v, 4) for v in lu], partage=[round(v, 1) for v in part @ flux],
               watts=[round(flux.sum() * 0.04 * 50), round(lu.sum() * 0.05 * 50, 1), round((part @ flux).sum() * 0.05 * 50)])

# --- Tôles et colle : 96 % d'acier (50), 4 % de colle (0,2) ; plaque de 20 mm chauffée dans la masse, 1 MW/m³, bords à la même température
LS, LC, PART, EP, SOURCE = 50, 0.2, 0.96, 0.02, 1e6
serie, parallele = 1 / (PART / LS + (1 - PART) / LC), PART * LS + (1 - PART) * LC


def toles(n):
    """Profil exact, couche par couche : demi-tôle, colle, demi-tôle."""
    d = EP / n
    x = np.concatenate([[0]] + [[(i + PART / 2) * d, (i + 1 - PART / 2) * d, (i + 1) * d] for i in range(n)])
    k = np.tile([LS, LC, LS], n)
    c = -SOURCE * np.sum(np.diff(x**2) / 2 / k) / np.sum(np.diff(x) / k)
    T = np.concatenate([[0], -np.cumsum((SOURCE * np.diff(x**2) / 2 + c * np.diff(x)) / k)])
    return x, T, np.max(np.abs(T - SOURCE * x * (EP - x) / 2 / serie))


homogene = dict(serie=round(serie, 2), parallele=round(parallele, 1), rapport=round(parallele / serie, 1), sommet=round(SOURCE * EP**2 / 8 / serie, 2), naif=round(SOURCE * EP**2 / 8 / parallele, 2),
                ecarts={n: round(toles(n)[2], 2) for n in (5, 10, 20, 40, 80)}, profil=[[round(v, 4) for v in toles(10)[0] * 1000], [round(v, 3) for v in toles(10)[1]]])


def motif(n, cote=0.5):
    """Part de la conductivité gardée par un carré percé d'un trou carré isolant, chaleur de gauche à droite."""
    x = (np.arange(n) + 0.5) / n
    plein = ~np.logical_and.outer(abs(x - 0.5) < cote / 2, abs(x - 0.5) < cote / 2)
    l, c, v, b, D = [], [], [], np.zeros(n * n), np.zeros(n * n)
    for i in range(n):
        for j in range(n):
            if not plein[i, j]:
                D[i * n + j] = 1
                continue
            for p, q in ((i + 1, j), (i - 1, j), (i, (j + 1) % n), (i, (j - 1) % n)):
                if p < 0 or p >= n:
                    D[i * n + j] += 2
                    b[i * n + j] += 2 * (p >= n)
                elif plein[p, q]:
                    D[i * n + j] += 1
                    l, c, v = l + [i * n + j], c + [p * n + q], v + [-1]
    N = np.arange(n * n)
    T = spsolve(coo_matrix((np.r_[v, D], (np.r_[l, N], np.r_[c, N])), shape=(n * n, n * n)).tocsr(), b).reshape(n, n)
    return 2 * T[0].sum(), T


trou = [round(motif(n)[0], 3) for n in (16, 32, 64)]


def net(x):
    """Supprime les zéros négatifs, dont le signe dépend du processeur."""
    if isinstance(x, dict):
        return {k: net(v) for k, v in x.items()}
    return [net(v) for v in x] if isinstance(x, (list, tuple)) else 0.0 if isinstance(x, float) and x == 0 else x


print(json.dumps(net(dict(
    simulateur=simulateur,
    lecon=dict(regime=regime, seuil=round(seuil), fermer=fermer, visc=visc, conduction=conduction, omega_max=round(2 / (1 + gain(300)), 2), imparfait=imparfait, sensible=sensible, relaxe=relaxe, relaxe_100=relaxe_100, demi=suite_demi, newton=suite_newton,
               temps=temps, pas_max=round(pas_max / 60), bilans=bilans, decoupage=decoupage, pires=pires, fort=fort, un_pas=un_pas, faux_equilibre=faux_equilibre, sous=sous, grilles=grilles, homogene=homogene, trou=trou),
    images=dict(courbe=courbe, tours300=[round(t, 2) for t in tours(300, n=12)], tours100=[round(t, 2) for t in tours(100, n=12)]),
)), ensure_ascii=False, indent=1))
