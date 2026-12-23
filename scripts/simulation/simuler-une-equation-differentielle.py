"""Valeurs de référence de la leçon « Simuler une équation différentielle ».

Écrites dans src/lib/simulateurs/references/simuler-une-equation-differentielle.json par :
node scripts/verifier-code.mjs --ecrire simuler-une-equation-differentielle
Vraies valeurs : DOP853 à 1e-13, ou formule exacte. Aucun nombre dominé par l’arrondi : seulement des conclusions.
"""
import json
from math import cos, cosh, exp, hypot, log, log2, pi, radians, sin, sqrt, tanh

import numpy as np
from scipy.integrate import solve_ivp

g = 9.81


def frein(cd=0.25, rayon=0.11, masse=0.43):
    return 1.2 * cd * pi * rayon**2 / (2 * masse)


K = frein()
V = sqrt(g / K)  # vitesse limite
U0 = np.array([0, 0, 25 * cos(radians(40)), 25 * sin(radians(40))])
fin = dict(rtol=1e-13, atol=1e-14, method="DOP853")


def ballon(k=K, vent=0.0, faute=""):
    def f(t, u):
        w, vy = u[2] - vent, u[3]
        v = hypot(w, vy)
        if faute == "axes":
            return np.array([u[2], vy, -k * abs(w) * w, -g - k * abs(vy) * vy])
        c = k * {"diametre": 4, "cd": 1.2}.get(faute, 1)
        return np.array([u[2], vy, -c * v * w, -(1.1 * g if faute == "g" else g) - c * v * vy])
    return f


def euler(f, t, u, h):
    return u + h * f(t, u)


def milieu(f, t, u, h):
    return u + h * f(t + h / 2, u + h / 2 * f(t, u))


def heun(f, t, u, h):
    a = f(t, u)
    return u + h / 2 * (a + f(t + h, u + h * a))


def rk(faute=""):
    def pas(f, t, u, h):
        a = f(t, u)
        b = f(t + h / 2, u + h / 2 * a)
        c = f(t + h / 2, u + h / 2 * (a if faute == "etape" else b))
        d = f(t + (h / 2 if faute == "temps" else h), u + h * c)
        return u + h / (5 if faute == "somme" else 6) * (a + 2 * b + 2 * c + d)
    return pas


rk4 = rk()


def aller(m, f, u, T, h, t0=0.0):
    for i in range(round(T / h)):
        u = m(f, t0 + i * h, u, h)
    return u


def ecart(u, w):
    return hypot(u[0] - w[0], u[1] - w[1])


def vrai(f, T, u=U0, t0=0.0, **o):
    return solve_ivp(f, (t0, t0 + T), u, **(fin | o)).y[:, -1]


chiffres = lambda x, n=4: float(f"{x:.{n}g}")
f, R = ballon(), vrai(ballon(), 1.6)
METHODES = {1: euler, 2: milieu, 4: rk4}
simulateur = dict(
    etat=[round(float(x), 10) for x in R],
    erreurs=[dict(methode=p, h=h, erreur=chiffres(ecart(aller(m, f, U0, 1.6, h), R), 5)) for p, m in METHODES.items() for h in (0.8, 0.4, 0.2, 0.1, 0.05, 0.025)],
)

# ——— Sol : segment entre deux points, ou dernier pas raccourci (dichotomie) ———
sol = lambda t, u: u[1]
sol.terminal, sol.direction = True, -1
tir = lambda k=K, u=U0, **o: solve_ivp(ballon(k), (0, 9), u, events=sol, **o)
exact = tir(**fin)
P = float(exact.y_events[0][0][0])


def portee(m, h, segment, k=K):
    f, u = ballon(k), U0
    while (w := m(f, 0, u, h))[1] >= 0:
        u = w
    if segment:
        return u[0] + (w[0] - u[0]) * u[1] / (u[1] - w[1])
    a, b = 0.0, h
    for _ in range(60):
        q = (a + b) / 2
        a, b = (q, b) if m(f, 0, u, q)[1] > 0 else (a, q)
    return m(f, 0, u, a)[0]


# ——— Vent de face de 5 m/s qui se lève à 0,7 s ———
avant = vrai(ballon(), 0.7)
apres = vrai(ballon(vent=-5), 0.9, avant, 0.7)
souffle = lambda t, u: ballon(vent=-5 if t >= 0.7 else 0)(t, u)

souffle73 = lambda t, u: ballon(vent=-5 if t >= 0.73 else 0)(t, u)
apres73 = vrai(ballon(vent=-5), 0.87, vrai(ballon(), 0.73), 0.73)


def coupe(h):
    n, m = round(0.7 / h), round(0.9 / h)
    return ecart(aller(rk4, ballon(vent=-5), aller(rk4, ballon(), U0, 0.7, 0.7 / n), 0.9, 0.9 / m), apres)


# ——— Chute sans vitesse de départ, avec air : formule exacte ———
chute = lambda T: -V * V / g * log(cosh(g * T / V))


def tombe(n):
    y, v, h = 0.0, 0.0, 1.6 / n
    p = lambda v: -g - K * abs(v) * v
    for _ in range(n):
        A = p(v)
        b = v + h / 2 * A
        B = p(b)
        c = v + h / 2 * B
        C = p(c)
        d = v + h * C
        y, v = y + h / 6 * (v + 2 * b + 2 * c + d), v + h / 6 * (A + 2 * B + 2 * C + p(d))
    return abs(y - chute(1.6))


# ——— Tests contre fautes : erreur à la fin pour trois pas ———
sinus = lambda t: np.array([20 * sin(t), 10 * sin(2 * t), 20 * cos(t), 20 * cos(2 * t)])
sinus_p = lambda t: np.array([20 * cos(t), 20 * cos(2 * t), -20 * sin(t), -40 * sin(2 * t)])
para = lambda t: np.array([20 * t - 2 * t * t, 16 * t - 5 * t * t, 20 - 4 * t, 16 - 10 * t])
para_p = lambda t: np.array([20 - 4 * t, 16 - 10 * t, -4, -10.0])


def essai(test, faute, partout=False):
    """partout : la même valeur fausse (g ou C_d) sert aussi à la formule du test."""
    m, l = rk(faute), []
    gt = 1.1 * g if partout and faute == "g" else g
    kt = 1.2 * K if partout and faute == "cd" else K
    juste = ballon(faute=faute) if partout else f
    for h in (0.2, 0.1, 0.05):
        if test == "vide":
            l.append(ecart(aller(m, ballon(0.0, faute=faute), U0, 1, h), (U0[2], U0[3] - gt / 2)))
        elif test == "chute":
            l.append(ecart(aller(m, ballon(faute=faute), np.zeros(4), 1, h), (0, -gt / kt / gt * log(cosh(gt * sqrt(kt / gt))))))
        else:
            s, sp = (sinus, sinus_p) if test == "fabriquee" else (para, para_p)
            force = lambda t, u: ballon(faute=faute)(t, u) + sp(t) - juste(t, s(t))
            l.append(ecart(aller(m, force, s(0), 1, h), s(1)))
    if l[2] < 1e-11:
        return "arrondi"
    return [chiffres(x, 3) for x in l] + [round(log2(l[1] / l[2]), 1)]


# ——— Rebond : lâché de 2 m, sol élastique de 40 000 N/m supposé ———
def rebond(t, u):
    y, v = u
    return np.array([v, -g - K * abs(v) * v - (40000 / 0.43 * y if y < 0 else 0)])


haut = np.array([2.0, 0.0])
Y = float(vrai(rebond, 1.2, haut, max_step=2e-4)[0])


def adaptatif(tol, h=0.01, T=1.2, complet=True):
    t, u, pas, refus = 0.0, haut, [], 0
    while T - t > 1e-12:
        h = min(h, T - t)
        a = rebond(t, u)
        b = rebond(t + h, u + h * a)
        E = h / 2 * float(max(abs(b - a)))
        if E <= tol:
            t, u = t + h, u + h / 2 * (a + b)
            pas.append((t, h))
        else:
            refus += 1
        h *= min(4, max(0.2, 0.9 * sqrt(tol / E)))
    if not complet:
        return abs(float(u[0]) - Y) * 1000
    n = len(pas) + refus
    return dict(tol=tol, pas=len(pas), refus=refus, y=round(float(u[0]), 4), erreur_mm=chiffres(abs(float(u[0]) - Y) * 1000, 3),
                pas_ms=[chiffres(1000 * z(p[1] for p in pas), 2) for z in (min, max)],
                contact=sum(0.6386 < p[0] < 0.65 for p in pas),
                fixe_meme_cout_m=chiffres(abs(float(aller(heun, rebond, haut, T, T / n)[0]) - Y), 2))


fixe = lambda n: float(aller(heun, rebond, haut, 1.2, 1.2 / n)[0])


def etendue(l, seuil=None):
    """Plus petite erreur, médiane et plus grande, en mm ; puis nombre d’essais au-dessus du seuil."""
    return [chiffres(float(x), 2) for x in (min(l), np.median(l), max(l))] + ([] if seuil is None else [sum(x > seuil for x in l), len(l)])


# ——— Barre à 9,5 m, événements ———
barre = lambda t, u: u[1] - 9.5
deux = [solve_ivp(ballon(), (0, 9), U0, events=[sol, barre], **o).t_events[1] for o in ({}, {"max_step": 0.05})]
sans = lambda t, u: u[1]
sans.terminal = True
arret = solve_ivp(ballon(), (0, 9), U0, events=sans)
defaut = tir()
racine = lambda t, u: 2 * np.sqrt(np.abs(u))
carre = lambda t, u: u * u
bloque = solve_ivp(carre, (0, 2), [1])

cartes = dict(
    k=round(K, 5), depart=[round(float(x), 2) for x in f(0, U0)], limite=round(V, 1),
    euler_pas=[[round(float(x), 3) for x in aller(euler, f, U0, 0.4 * n, 0.4)] for n in (1, 2, 3, 4)],
    vrai_pas=[[round(float(x), 2) for x in vrai(f, 0.4 * n)] for n in (1, 2, 3, 4)],
    locale=[[p, h, chiffres(ecart(m(f, 0, U0, h), vrai(f, h)), 3)] for p, m in METHODES.items() for h in (0.4, 0.2, 0.1)],
    unicite=dict(euler_zero=float(aller(euler, racine, 0.0, 2, 0.001)), euler_presque=round(float(aller(euler, racine, 1e-12, 2, 0.001)), 2), solve_ivp=float(solve_ivp(racine, (0, 2), [0]).y[0, -1])),
    explosion=dict(euler_1=[[h, chiffres(aller(euler, carre, 1.0, 1, h), 3)] for h in (0.1, 0.05, 0.01)], euler_12=round(aller(euler, carre, 1.0, 1.2, 0.1), 1), success=bloque.success, arret=round(float(bloque.t[-1]), 2)),
    portee=[[p, h, round(portee(m, h, s) - P, 6) + 0.0, s] for s in (True, False) for p, m in METHODES.items() for h in (0.2, 0.1, 0.05)],
    vent=[[h, chiffres(ecart(aller(rk4, souffle, U0, 1.6, h), apres) * 1000, 3), chiffres(coupe(h) * 1000, 2)] for h in (0.1, 0.05, 0.025)],
    vent_073=[[h, chiffres(ecart(aller(rk4, souffle73, U0, 1.6, h), apres73) * 1000, 2)] for h in (0.2, 0.1, 0.05, 0.025, 0.0125)],
    vent_effet=round(ecart(apres, R), 2),
    chute=dict(exact=round(chute(1.6), 3), erreurs=[chiffres(tombe(n), 3) for n in (8, 16, 32)], plancher_ms_2=tombe(1000) < 1e-13, plus_bas_a_2_us=tombe(800000) < tombe(1000)),
    essais={t: {q or "aucune": essai(t, q) for q in ("", "etape", "temps", "axes", "diametre", "cd", "g", "somme")} for t in ("vide", "chute", "fabriquee", "parabole")},
    essais_faux_partout={t: {q: essai(t, q, True) for q in ("cd", "g")} for t in ("vide", "chute", "fabriquee")},
    rebond=dict(y=round(Y, 4), sol=round(sqrt(2 * 2 / g), 3), contact_ms=round(1000 * pi * sqrt(0.43 / 40000), 1), essais=[adaptatif(q) for q in (0.1, 0.01, 0.001)],
                fixe=[[n, chiffres(abs(float(aller(heun, rebond, haut, 1.2, 1.2 / n)[0]) - Y) * 1000, 2)] for n in (1000, 3000, 6000, 10000)],
                fixe_12_ms_m=[[n, round(fixe(n), 1)] for n in (100, 103)],
                fixe_950_a_1050_mm=etendue([abs(fixe(n) - Y) * 1000 for n in range(950, 1051)]),
                tol_0107_mm=chiffres(adaptatif(0.0107)["erreur_mm"], 3),
                tol_voisines_mm=[[c, *etendue([adaptatif(c * (0.8 + i / 1000), complet=False) for i in range(401)], 100)] for c in (0.1, 0.01, 0.001)],
                solve_ivp=[[q, round(float(solve_ivp(rebond, (0, 1.2), haut, rtol=q, atol=q / 1000).y[0, -1]), 4)] for q in (1e-3, 1e-6, 1e-9)]),
    evenements=dict(sol=[round(float(defaut.t_events[0][0]), 3), round(float(defaut.y_events[0][0][0]), 3)], serre=round(float(tir(rtol=1e-8, atol=1e-10).y_events[0][0][0]), 4), pas=[round(float(t), 2) for t in defaut.t], pentes=defaut.nfev, barre=[[round(float(t), 2) for t in q] for q in deux],
                    sans_direction=[float(arret.t[-1]), arret.success], sommet=round(float(max(solve_ivp(f, (0, 2), U0, t_eval=np.linspace(1, 2, 2001), **fin).y[1])), 2)),
    reponse=dict(portee=round(P, 4), duree=round(float(exact.t[-1]), 3), cd=[[c, round(float(tir(frein(c), **fin).y_events[0][0][0]), 1)] for c in (0.2, 0.25, 0.3)],
                 v0=[[v, round(float(tir(K, U0 * v / 25, **fin).y_events[0][0][0]), 1)] for v in (24, 26)]),
)
print(json.dumps(dict(simulateur=simulateur, cartes=cartes), indent=1))
