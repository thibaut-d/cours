"""Valeurs de référence de la leçon « Différentiation automatique et méthode adjointe ».

Écrites dans src/lib/simulateurs/references/differentiation-automatique-et-adjoint.json par :
node scripts/verifier-code.mjs --ecrire differentiation-automatique-et-adjoint
Pièce : 40 W/K, 1,44 MJ/K, dehors 5 °C, départ 20 °C ; Euler au pas d’une heure : T ← 0,9 T + 0,5 + 2,5 P (P en kW).
Score en centimes : électricité a·P² (a = 5 la nuit, 20 ensuite) et inconfort 4·(T − 20)², chaque heure.
"""
import json
import random
from math import sqrt

H = 24
A = [5] * 7 + [20] * 17


class Dual:
    def __init__(s, v, d=0.0): s.v, s.d = v, d
    def __add__(a, b): b = lire(b); return Dual(a.v + b.v, a.d + b.d)
    def __mul__(a, b): b = lire(b); return Dual(a.v * b.v, a.d * b.v + a.v * b.d)
    def __truediv__(a, b): b = lire(b); return Dual(a.v / b.v, (a.d * b.v - a.v * b.d) / b.v**2)
    __radd__, __rmul__ = __add__, __mul__


lire = lambda x: x if isinstance(x, Dual) else Dual(x)


def temperatures(P, b=0.0, pousse=(0, 0.0)):
    T = [20.0]
    for k, p in enumerate(P):
        T.append(0.9 * T[-1] + 0.5 + 2.5 * p - b * (T[-1] - 5) ** 1.5 + (pousse[1] if k + 1 == pousse[0] else 0))
    return T


def score(P, **o):
    return sum(u * p * p for u, p in zip(A, P)) + sum(4 * (t - 20) ** 2 for t in temperatures(P, **o)[1:])


def retour(T, w, fuite=0.0):
    """Adjoints : `w[k]` est la pente directe du score en T[k] ; renvoie μ₁ … μ₂₄."""
    mu = [0.0] * (H + 2)
    for k in range(H, 0, -1):
        mu[k] = w[k] + ((0.9 - fuite * sqrt(T[k] - 5)) * mu[k + 1] if k < H else 0)
    return mu


def gradient(P, b=0.0, fuite=None):
    T = temperatures(P, b)
    mu = retour(T, [8 * (t - 20) for t in T], 1.5 * b if fuite is None else fuite)
    return [2 * A[k] * P[k] + 2.5 * mu[k + 1] for k in range(H)], mu, T


a2 = lambda v, n=2: [round(float(x), n) + 0.0 for x in v]
P = [0.4] * H
g, mu, T = gradient(P)

# Petit programme d’une heure.
petit = lambda t, p: 20 * p * p + 4 * (0.9 * t + 2.5 * p + 0.5 - 20) ** 2
petites = dict(f=round(petit(20, 0.4), 2), avant=round((petit(20, 0.41) - petit(20, 0.4)) / 0.01, 2), avant_fin=round((petit(20, 0.401) - petit(20, 0.4)) / 0.001, 3), centree=round((petit(20, 0.41) - petit(20, 0.39)) / 0.02, 4))

# Dérivée de la température finale : deux chemins, l’adjoint et une simulation par puissance.
fin = retour(T, [0] * H + [1.0])
base = temperatures(P)[H]
pousses = [temperatures(P[:k] + [P[k] + 0.1] + P[k + 1:])[H] - base for k in range(H)]
assert all(abs(2.5 * fin[k + 1] - q / 0.1) < 1e-9 for k, q in enumerate(pousses))

# Pièges, exécutés avec les nombres duaux.
def racine(x, tol, un_de_plus=0):
    """√a par Newton, en a = 4, depuis x ; tours et dérivée calculée (la vraie est 0,25)."""
    a, x, n = Dual(4.0, 1.0), Dual(x), 0
    while abs(x.v**2 - 4) > tol:
        x, n = 0.5 * (x + a / x), n + 1
    for _ in range(un_de_plus):
        x = 0.5 * (x + a / x)
    return [n, round(x.v, 4), round(x.d, 4)]

def retard(x, tol):
    """Même boucle : tours, erreur de la valeur et dérivée calculée, avec plus de chiffres."""
    a, x, n = Dual(4.0, 1.0), Dual(x), 0
    while abs(x.v**2 - 4) > tol:
        x, n = 0.5 * (x + a / x), n + 1
    return dict(tours=n, erreur=float(f"{x.v - 2:.2g}"), derivee=round(x.d, 6))

def raccourci(p): return 0.9 * Dual(20.0) + 0.5 if p.v == 0 else 0.9 * Dual(20.0) + 0.5 + 2.5 * p
def valeur_absolue(x): return x if x.v > 0 else -1 * x

def thermostat(seuil, n=H):
    t, s = Dual(20.0), Dual(seuil, 1.0)
    for _ in range(n):
        t = 0.9 * t + 0.5 + (2.5 if t.v < s.v else 0)
    return [round(t.v, 2), t.d]

pieges = dict(
    racine_depart_juste=racine(2.0, 1e-6), racine_un_tour_de_plus=racine(2.0, 1e-6, 1), racine_depart_3=racine(3.0, 1e-6), racine_depart_2001=retard(2.001, 1e-6),
    raccourci=[raccourci(Dual(0.0, 1.0)).d, raccourci(Dual(0.1, 1.0)).d],
    absolue=[valeur_absolue(Dual(v, 1.0)).d for v in (-0.5, 0.0, 0.5)],
    thermostat={str(s): thermostat(s) for s in (17, 18, 19)},
)

# Fenêtre entrouverte : courbe en V et produit scalaire.
B = 0.01
random.seed(2026)
d = [random.uniform(-1, 1) for _ in range(H)]
w = [0.0] + [random.uniform(-1, 1) for _ in range(H)]
def ecart(h, G): return abs((score([p + h * q for p, q in zip(P, d)], b=B) - score([p - h * q for p, q in zip(P, d)], b=B)) / (2 * h) - sum(x * y for x, y in zip(G, d)))
def produits(direct, inverse):
    """(J·d)·w par le mode direct, d·(Jᵀ·w) par le mode inverse, J : puissances → températures."""
    Tf, t, gauche = temperatures(P, B), 0.0, 0.0
    for k in range(H):
        t = (0.9 - direct * sqrt(Tf[k] - 5)) * t + 2.5 * d[k]
        gauche += w[k + 1] * t
    m = retour(Tf, w, inverse)
    return [round(gauche, 3), round(sum(2.5 * m[k + 1] * d[k] for k in range(H)), 3)]
juste, faux, mauvais = (gradient(P, B, x)[0] for x in (0.015, 0.0, 0.01))
assert ecart(1e-5, juste) < 1e-5 < ecart(1e-12, juste)
fenetre = dict(
    pente=round(sum(x * y for x, y in zip(juste, d)), 1), score=round(score(P, b=B), 1), T=a2(temperatures(P, B)),
    V=[[h, float(f"{ecart(h, juste):.2g}"), round(ecart(h, faux), 1), round(ecart(h, mauvais), 1)] for h in (0.1, 0.01, 0.001)],
    produits=dict(juste=produits(0.015, 0.015), oubli_au_retour=produits(0.015, 0.0), faux_des_deux_cotes=produits(0.01, 0.01)),
)

# Nombre d’opérations, compté par la machine.
class Compte(float):
    n = 0
for nom in ("__add__", "__radd__", "__sub__", "__rsub__", "__mul__", "__rmul__"):
    def op(a, b, nom=nom):
        Compte.n += 1
        return Compte(getattr(float, nom)(float(a), float(b)))
    setattr(Compte, nom, op)
def operations():
    p, t, s, memoire = [Compte(x) for x in P], Compte(20), Compte(0), []
    for k in range(H):
        t = 0.9 * t + 0.5 + 2.5 * p[k]
        e = t - 20
        s = s + A[k] * p[k] * p[k] + 4 * e * e
        memoire.append(e)
    aller, m = Compte.n, Compte(0)
    G = [0.0] * H
    for k in reversed(range(H)):
        m = 8 * memoire[k] + 0.9 * m
        G[k] = Compte(2) * A[k] * p[k] + 2.5 * m
    retour = Compte.n - aller  # avant le contrôle, dont les soustractions compteraient aussi
    assert all(abs(x - y) < 1e-9 for x, y in zip(G, g))
    return [aller, retour]

# Simulateur : n puissances (chacune tenue 24/n heures), m températures relevées (une toutes les 24/m heures).
def jacobienne(n, m):
    bloc, pas = H // n, H // m
    J1 = [[0.0] * n for _ in range(m)]
    J2 = [[0.0] * n for _ in range(m)]
    for j in range(n):                       # un passage direct par entrée
        t = 0.0
        for k in range(H):
            t = 0.9 * t + 2.5 * (k // bloc == j)
            if (k + 1) % pas == 0: J1[(k + 1) // pas - 1][j] = t
    for i in range(m):                       # un passage inverse par sortie
        q = 0.0
        for k in reversed(range(H)):
            q = 0.9 * q + ((k + 1) == (i + 1) * pas)
            J2[i][k // bloc] += 2.5 * q
    assert all(abs(x - y) < 1e-9 for u, v in zip(J1, J2) for x, y in zip(u, v))
    return dict(n=n, m=m, direct=n, inverse=m)

pas = 5e-4
print(json.dumps(dict(
    simulateur=[jacobienne(n, m) for n in (1, 3, 12, 24) for m in (1, 3, 12, 24)],
    cartes=dict(
        petit=petites, T=a2(T), f=round(score(P), 1), gradient=a2(g, 1), adjoints=a2(mu[1:H + 1], 1), fin=a2([2.5 * x for x in fin[1:H + 1]], 3),
        pousse=dict(heure=7, prix=round(mu[7], 1), un_centieme=round((score(P, pousse=(7, 0.01)) - score(P)), 3), un_degre=round(score(P, pousse=(7, 1.0)) - score(P), 1)),
        descente=round(score([p - pas * x for p, x in zip(P, g)]), 1), puissances=a2([p - pas * x for p, x in zip(P, g)]),
        pieges=pieges, fenetre=fenetre, operations=operations(), demi_minutes=365 * 24 * 120, jours=round(365 * 24 * 120 / 86400, 1)),
), indent=1))
