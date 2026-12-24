"""Valeurs de référence de la leçon « Mécanique des solides ».

Écrites dans src/lib/simulateurs/references/mecanique-des-solides.json par :
node scripts/verifier-code.mjs --ecrire mecanique-des-solides

Trois parties : « simulateur », la plaque trouée ; « lecon », les nombres du texte ; « images », les valeurs dessinées.
La plaque est calculée par deux chemins qui ne partagent rien : éléments finis (triangles), et séries de Kolosov et
Muskhelishvili, qui respectent exactement le bord libre du trou et ajustent les autres bords par moindres carrés.
Longueurs en mm, forces en N, contraintes en MPa. Options : --coefs affiche les coefficients copiés dans le simulateur ;
--complet pousse les maillages plus loin (sur la sortie d’erreur, le JSON ne change pas).
"""
import json
import sys

import numpy as np
from scipy.linalg import eigh
from scipy.optimize import brentq
from scipy.sparse import coo_array
from scipy.sparse.linalg import splu

E, NU, EP, F, LIMITE = 210000.0, 0.3, 10.0, 60000.0, 235.0
PLANES = E / (1 - NU**2) * np.array([[1, NU, 0], [NU, 1, 0], [0, 0, (1 - NU) / 2]])
c = E / (1 + NU) / (1 - 2 * NU)
DEFO = c * np.array([[1 - NU, NU, 0], [NU, 1 - NU, 0], [0, 0, (1 - 2 * NU) / 2]])


# --- Triangles à trois nœuds, vectorisés
def formes(P, T, faute=""):
    x, y = P[T, 0], P[T, 1]
    j, k = [1, 2, 0], [2, 0, 1]
    G = np.stack([y[:, j] - y[:, k], x[:, k] - x[:, j]], 2)
    A = (x * G[:, :, 0]).sum(1) / 2
    G = G / (2 * A)[:, None, None]
    B = np.zeros((len(T), 3, 6))
    B[:, 0, 0::2] = B[:, 2, 1::2] = G[:, :, 0]
    B[:, 1, 1::2] = B[:, 2, 0::2] = G[:, :, 1]
    if faute:
        B[:, faute[0], faute[1]] *= 1.1
    return A, B


def ddl(T):
    return np.stack([2 * T, 2 * T + 1], 2).reshape(len(T), 6)


def raideur(P, T, D=PLANES, e=EP, faute=""):
    A, B = formes(P, T, faute)
    Ke = e * A[:, None, None] * np.einsum("tai,ab,tbj->tij", B, D, B)
    d = ddl(T)
    I, J = np.repeat(d, 6, 1).ravel(), np.tile(d, (1, 6)).ravel()
    return coo_array((Ke.ravel(), (I, J)), shape=(2 * len(P),) * 2).tocsc()


def resoudre(K, b, fixe, valeurs=0.0):
    U = np.zeros(K.shape[0])
    U[fixe] = valeurs
    libre = np.setdiff1d(np.arange(len(U)), fixe)
    U[libre] = splu(K[libre][:, libre].tocsc()).solve((b - K @ U)[libre])
    return U


def contraintes(P, T, U, D=PLANES, faute=""):
    return np.einsum("ab,tbj,tj->ta", D, formes(P, T, faute)[1], U[ddl(T)])


def mises(s, sz=0.0):
    x, y, t = np.moveaxis(np.asarray(s), -1, 0)
    return np.sqrt(((x - y) ** 2 + (y - sz) ** 2 + (sz - x) ** 2) / 2 + 3 * t**2)


# --- Un quart de plaque, 100 × 50 mm, trou rond de rayon R ou trou carré de côté 2R
def mailler(n, R=10.0, serre=2, carre=False):
    i, m = np.arange(n + 1), n // 3
    droite, haut = np.minimum(1, (n - i) / (n - m)), np.minimum(1, i / m)
    bord = np.c_[100 * droite, 50 * haut]
    a = np.pi / 2 * i / n
    trou = R * (np.c_[droite, haut] if carre else np.c_[np.cos(a), np.sin(a)])
    s = ((i / n) ** serre)[:, None, None]
    q = (np.arange(n)[:, None] * (n + 1) + np.arange(n)).ravel()
    T = np.r_[np.c_[q, q + n + 1, q + n + 2], np.c_[q, q + n + 2, q + 1]]
    return (trou + s * (bord - trou)).reshape(-1, 2), T


def plaque(n, D=PLANES, e=EP, faute="", force=F, **k):
    P, T = mailler(n, **k)
    x, y = P.T
    bout, b = np.flatnonzero(x > 100 - 1e-9), np.zeros(2 * len(P))
    part = force / 100 * np.diff(y[bout]) / 2
    b[2 * bout[:-1]] += part
    b[2 * bout[1:]] += part
    gauche, bas = np.flatnonzero(x < 1e-9), np.flatnonzero(y < 1e-9)
    K = raideur(P, T, D, e, faute)
    U = resoudre(K, b, np.r_[2 * gauche, 2 * bas + 1])
    return dict(P=P, T=T, U=U, S=contraintes(P, T, U, D, faute), retenue=-2 * (K @ U)[2 * gauche].sum() / 1000,
                allongement=2 * U[2 * bout].mean())


def aux_noeuds(m):
    A, w, s = formes(m["P"], m["T"])[0], np.zeros(len(m["P"])), np.zeros((len(m["P"]), 3))
    for t in m["T"].T:
        np.add.at(w, t, A)
        np.add.at(s, t, m["S"] * A[:, None])
    return s / w[:, None]


# --- Même plaque sans maillage : φ′(z) = Σ aₖ (z/e)^k, k pair ; ψ′ s’en déduit pour que le bord du trou soit libre
def base(z, R, P, Q):
    k = np.r_[2 * np.arange(P + 1), -2 * np.arange(1, Q + 1)]
    e = np.where(k >= 0, 100.0, R)
    z = np.asarray(z, complex)[..., None]
    f, g = (z / e) ** k, (R * R / z / e) ** k
    d = k * f / z
    w = 2 * (np.conj(z) * d + R * R / z**2 * (f + g) - R * R / z * d)
    return np.stack([2 * f.real - w.real / 2, 2 * f.real + w.real / 2, w.imag / 2], -2)


def series(R, P=24, Q=10, N=60):
    x, y = np.linspace(0, 100, N + 1), np.linspace(0, 50, N + 1)
    h, d = base(x + 50j, R, P, Q), base(100 + 1j * y, R, P, Q)
    A, b = np.r_[h[:, 1], h[:, 2], d[:, 0], d[:, 2]], np.r_[0 * x, 0 * x, 0 * y + 1, 0 * y]
    s = np.linalg.norm(A, axis=0)
    a = np.linalg.lstsq(A / s, b, rcond=1e-14)[0] / s
    return a, lambda z: np.einsum("...ij,j->...i", base(z, R, P, Q), a), abs(A @ a - b).max()


if "--coefs" in sys.argv:
    for R in (5, 10, 20, 30):
        print(R, [float(f"{v:.8g}") for v in series(R)[0]])
    sys.exit()

simulateur = []
for R in (5, 10, 20, 30):
    m, (_, champ, reste) = plaque(48, R=R), series(R)
    assert reste < 4e-3
    s = champ(np.array([1j * R, R, 50j])) * 60
    v = mises(m["S"])
    lieu = m["P"][m["T"][v.argmax()]].mean(0)
    simulateur.append(dict(rayon=R, triangles=round(v.max()), haut=round(s[0, 0], 1), droite=round(s[1, 1], 1),
                           bord=round(s[2, 0]), en_haut=bool(lieu[0] < 0.05 * R + 0.5 and lieu[1] < R + 0.5)))

# --- Convergence au bord du trou
_, exact, _ = series(10)
fin = exact(np.array(10j))[0] * 60


def erreur(m, N):
    """Écart quadratique moyen des contraintes, lu aux milieux des côtés : par triangle, puis lissé aux nœuds."""
    P, T = m["P"], m["T"]
    A = formes(P, T)[0]
    r = np.zeros(2)
    for i, j in (0, 1), (1, 2), (2, 0):
        q = (P[T[:, i]] + P[T[:, j]]) / 2
        v = exact(q[:, 0] + 1j * q[:, 1]) * 60
        for k, w in enumerate((m["S"], (N[T[:, i]] + N[T[:, j]]) / 2)):
            r[k] += (A[:, None] * (w - v) ** 2).sum() / 3
    return np.sqrt(r / A.sum())


rond, profil = [], None
for n in (12, 24, 48):
    m = plaque(n)
    N, P, T = aux_noeuds(m), m["P"], m["T"]
    e = erreur(m, N)
    rond.append(dict(triangles=len(T), maximum=round(mises(m["S"]).max(), 1), noeud=round(N[n, 0], 1), retenue=round(m["retenue"], 2),
                     allongement=round(m["allongement"], 4), par_triangle=round(e[0], 2), aux_noeuds=round(e[1], 2)))
    if n == 12:
        profil = [[round(v, 2) for v in sorted(P[t][P[t][:, 0] < 1e-9, 1])] + [round(s[0], 1)]
                  for t, s in zip(T, m["S"]) if (P[t][:, 0] < 1e-9).sum() == 2]
        sommets = [[round(P[i, 1], 2), round(N[i, 0], 1)] for i in range(n, len(P), n + 1)]
        profil.sort()

angle = [dict(triangles=2 * n * n, carre=round(mises(plaque(n, serre=1, carre=True)["S"]).max()),
              rond=round(mises(plaque(n, serre=1)["S"]).max())) for n in (12, 24, 48, 96)]
expo = brentq(lambda t: np.sin(1.5 * np.pi * t) + t * np.sin(1.5 * np.pi), 0.3, 0.8)

# --- Quelles fautes chaque essai voit-il ?
P5 = np.array([[0, 0], [100, 0], [100, 100], [0, 100], [40, 60.0]])
T5 = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
uni = np.c_[3e-4 * P5[:, 0] + 1e-4 * P5[:, 1], 2e-4 * P5[:, 0] - 1e-4 * P5[:, 1]].ravel()
tourne = np.c_[-1e-3 * P5[:, 1], 1e-3 * P5[:, 0]].ravel()
CONTR = PLANES @ [3e-4, -1e-4, 3e-4]


def uniforme(D=PLANES, e=EP, faute=""):
    U = resoudre(raideur(P5, T5, D, e, faute), np.zeros(10), np.arange(8), uni[:8])
    return abs(U - uni).max(), abs(contraintes(P5, T5, U, D, faute) - CONTR).max()


def pleine(D, e, force, nx=10, ny=5):
    """Allongement de la plaque sans trou (un quart, grille régulière) : des nœuds libres partout."""
    P = np.array([[100 * i / nx, 50 * j / ny] for i in range(nx + 1) for j in range(ny + 1)])
    q = (np.arange(nx)[:, None] * (ny + 1) + np.arange(ny)).ravel()
    T, b, bout = np.r_[np.c_[q, q + ny + 1, q + ny + 2], np.c_[q, q + ny + 2, q + 1]], np.zeros(2 * len(P)), np.arange(nx * (ny + 1), len(P))
    b[2 * bout] = force / 2 / ny
    b[2 * bout[[0, -1]]] /= 2
    U = resoudre(raideur(P, T, D, e), b, np.r_[2 * np.flatnonzero(P[:, 0] == 0), 2 * np.flatnonzero(P[:, 1] == 0) + 1])
    return 2 * U[2 * bout].mean()


# Une faute est « vue » si la valeur lue s’écarte de plus de 0,001 mm, 0,01 MPa ou 0,01 kN.
G2 = PLANES * np.array([[1, 1, 1], [1, 1, 1], [1, 1, 2]])
essais, allonge = {}, {}
for nom, D, e, force in ("juste", PLANES, EP, F), ("glissement", G2, EP, F), ("double", 2 * PLANES, EP, F), ("epaisseur", PLANES, 1.0, F), ("force", PLANES, EP, F / 2):
    du, ds = uniforme(D, e)
    a = [pleine(D, e, force), pleine(D, e, force, 40, 20)]
    essais[nom] = [bool(du < 1e-3), bool(ds < 1e-2), bool(abs(plaque(12, D, e, force=force)["retenue"] - 60) < 1e-2), all(bool(abs(v - 60 / E * 200) < 1e-3) for v in a)]
    allonge[nom] = [round(v, 4) for v in a]
cases = [round(uniforme(faute=c)[1], 2) for c in ((0, 0), (0, 2), (0, 4), (1, 1), (1, 3), (1, 5), (2, 0), (2, 1), (2, 2), (2, 3), (2, 4), (2, 5))]
rotation = abs(contraintes(P5, T5, tourne)).max() < 1e-9

# --- Lame encastrée : rectangles à quatre nœuds, ou chaque rectangle coupé en deux triangles
L, H, RHO = 200.0, 5.0, 7.85e-9
SX, SY = np.array([-1, 1, 1, -1]), np.array([-1, -1, 1, 1])


def rectangle(a, b, genre):
    if genre == "triangles":
        p, t = np.array([[0, 0], [a, 0], [a, b], [0, b]]), np.array([[0, 1, 2], [0, 2, 3]])
        A = a * b / 2
        M = np.zeros((8, 8))
        for q in t:
            d = ddl(q[None])[0]
            M[np.ix_(d, d)] += RHO * A / 12 * np.kron(np.ones((3, 3)) + np.eye(3), np.eye(2))
        return raideur(p, t, e=1.0).toarray(), M
    g, K = 3**-0.5, np.zeros((8, 8))

    def B(r, s):
        m = np.zeros((3, 8))
        m[0, 0::2] = m[2, 1::2] = SX * (1 + s * SY) / (2 * a)
        m[1, 1::2] = m[2, 0::2] = SY * (1 + r * SX) / (2 * b)
        return m

    for r in (-g, g):
        for s in (-g, g):
            m = B(r, s)
            if genre == "remede":
                m[2] = B(0, 0)[2]
            K += m.T @ PLANES @ m * a * b / 4
    N = (1 + np.outer(SX, SX) / 3) * (1 + np.outer(SY, SY) / 3) / 16
    return K, RHO * a * b * np.kron(N, np.eye(2))


def lame(nx, ny, genre, h=H, combien=1):
    Ke, Me = rectangle(L / nx, h / ny, genre)
    q = (np.arange(nx)[:, None] * (ny + 1) + np.arange(ny)).ravel()
    d = np.stack([q, q + ny + 1, q + ny + 2, q + 1], 1)
    d = np.stack([2 * d, 2 * d + 1], 2).reshape(-1, 8)
    n, k = 2 * (nx + 1) * (ny + 1), 2 * (ny + 1)
    K, M = np.zeros((n, n)), np.zeros((n, n))
    I = (d[:, :, None], d[:, None, :])
    np.add.at(K, I, Ke)
    np.add.at(M, I, Me)
    return np.sqrt(eigh(K[k:, k:], M[k:, k:], eigvals_only=True, subset_by_index=[0, combien - 1])) / (2 * np.pi)


def poutre(h=H, n=1):
    bl = [1.875104, 4.694091][n - 1]
    return bl**2 / (2 * np.pi) * np.sqrt(E * h**2 / 12 / RHO) / L**2


table = [dict(mailles=[nx, ny], **{g: round(lame(nx, ny, g)[0], 0 if g == "triangles" else 1) for g in ("rectangles", "remede", "triangles")})
         for nx, ny in ((20, 1), (40, 1), (40, 2), (80, 4))]
exces = {a: [round(1 / (1 - NU**2) + (a / H) ** 2 / (2 * (1 + NU)), 3), round(poutre() * np.sqrt(1 / (1 - NU**2) + (a / H) ** 2 / (2 * (1 + NU))), 1)]
         for a in (10, 5)}

# --- Petits calculs du texte
tenseur = np.array([[80.0, 30], [30, 0]])
sig = F / (EP * 100)
kt = fin / 60
lecon = dict(
    barre=dict(contrainte=round(sig, 1), deformation=round(sig / E * 1e3, 3), allongement=round(sig / E * 200, 4), raideur=round(E * EP * 100 / 200), retrait=round(NU * sig / E * 100, 4)),
    principales=[round(v, 3) for v in np.linalg.eigvalsh(tenseur)], mises=round(mises([80.0, 0, 30]).item(), 1),
    pression=round(mises([80.0, 80, 0], 80.0).item() + 0.0, 1),
    deformation_plane=dict(epaisseur=round(NU * sig, 1), mises=round(mises([sig, 0, 0], NU * sig).item(), 1), raccourci=round(100 * NU**2, 1),
                           haut_plan=round(mises(plaque(24)["S"]).max(), 1), mises_plan=round(mises((e := plaque(24, DEFO)["S"]), NU * (e[:, 0] + e[:, 1])).max(), 1), ecart=round(abs(plaque(24, DEFO)["S"] - plaque(24)["S"]).max(), 1), haut_epais=round(plaque(24, DEFO)["S"][:, 0].max() / plaque(24)["S"][:, 0].max(), 4)),
    exact=round(fin, 1), facteur=round(kt, 3), publie=[3.148, 3.156], coefficient=round(LIMITE / fin, 2), force_limite=round(F * LIMITE / fin / 1000),
    rond=rond, marge=round(1.25 * (rond[2]["maximum"] - rond[1]["maximum"]), 1), angle=angle, exposant=round(expo, 4), facteur_angle=round(2 ** (1 - expo), 2),
    essais=essais, allonge=allonge, cases=cases, net=[round(F / 800), round(fin / 75, 1)], rotation=bool(rotation), poutre=round(poutre(), 1), lame=table, exces=exces,
    poutre_double=round(lame(80, 4, "remede", 10.0)[0], 1), deuxieme=[round(poutre(n=2)), round(lame(80, 4, "remede", combien=2)[1])],
)
if "--complet" in sys.argv:
    for n in (96, 192):
        for k in (dict(), dict(serre=1), dict(serre=1, carre=True)):
            m = plaque(n, **k)
            print(n, k, mises(m["S"]).max().round(2), erreur(m, aux_noeuds(m)).round(3) if not k else "", file=sys.stderr)
    print("lame 160 × 8", lame(160, 8, "remede"), file=sys.stderr)
print(json.dumps(dict(simulateur=simulateur, lecon=lecon, images=dict(profil=profil, sommets=sommets)), ensure_ascii=False, indent=1))
