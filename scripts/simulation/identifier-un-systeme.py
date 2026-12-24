# Nombres de la leçon « Identifier un système ». Sortie : JSON, comparé au caractère près par verifier-code.
# Avec --complet : séries plus lourdes, écrites sur la sortie d’erreur ; le JSON ne change pas. Commande et résultats à la fin du fichier.
# Pièce à deux températures (air 0,10 MJ/K, mur 1,34 MJ/K, 40 et 200 W/K). u : écart de puissance en kW, y : écart de l’air en °C.
import json
import os
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from scipy.signal import lfilter

SIGMA, PAS, N = 0.2, 1 / 6, 252
rng = np.random.default_rng(2026)
rng2 = np.random.default_rng(78)  # tirages des calculs ajoutés après la relecture : les premiers nombres ne bougent pas


def arrondi(v, d=2):
    if isinstance(v, (list, tuple, np.ndarray)):
        return [arrondi(w, d) for w in v]
    return round(float(v), d) + 0.0


def typique(e):
    return float(np.sqrt(np.mean(np.asarray(e) ** 2)))


def piece(G=0.04, X=0.2, Ca=0.10, Cm=1.34, h=PAS):
    """Passage exact d’un relevé au suivant : F, b, puis a₁, a₂, b₁, b₂. Conductances en kW/K, capacités en MJ/K."""
    A = 3.6 * np.array([[-(G + X) / Ca, X / Ca], [X / Cm, -X / Cm]])
    m, d = (A[0, 0] + A[1, 1]) / 2, np.sqrt((A[0, 0] - A[1, 1]) ** 2 / 4 + A[0, 1] * A[1, 0])
    e1, e2 = np.exp((m + d) * h), np.exp((m - d) * h)
    F = ((A - (m - d) * np.eye(2)) * e1 - (A - (m + d) * np.eye(2)) * e2) / (2 * d)
    b = np.array([1 / G, 1 / G]) - F @ np.array([1 / G, 1 / G])
    return F, b, np.array([F[0, 0] + F[1, 1], -e1 * e2, b[0], F[0, 1] * b[1] - F[1, 1] * b[0]]), (e1, e2), (-1 / (m + d), -1 / (m - d))


def simuler(th, u):
    n = len(th) // 2
    return lfilter(np.concatenate([[0.0], th[n:]]), np.concatenate([[1.0], -th[:n]]), u)


def binaire(bits=6, prise=5, creneaux=63, tenue=4, amp=0.3):
    r, s = [1] * bits, []
    for _ in range(creneaux):
        s.append(r[-1])
        r = [r[-1] ^ r[prise - 1]] + r[:-1]
    return amp * np.repeat(2.0 * np.array(s) - 1, tenue)


def decale(x, i):
    y = np.zeros(len(x))
    y[i:] = x[: len(x) - i]
    return y


def tableau(y, u, n):
    """Colonnes y₋₁, u₋₁, y₋₂, u₋₂… : les ordres sont emboîtés. Avant l’essai, la pièce est à l’équilibre : zéros."""
    return np.column_stack([decale(x, i) for i in range(1, n + 1) for x in (y, u)])


def ajuster(y, u, n):
    """Tous les ordres de 1 à n avec une seule factorisation QR : paramètres et somme des carrés."""
    R = np.linalg.qr(np.column_stack([tableau(y, u, n), y]), mode="r")
    th, S = [], []
    for k in range(1, n + 1):
        w = np.linalg.solve(R[: 2 * k, : 2 * k], R[: 2 * k, -1])
        th.append(np.concatenate([w[0::2], w[1::2]]))
        S.append(float(np.sum(R[2 * k :, -1] ** 2)))
    return th, np.array(S)


def un_pas(th, y, u):
    n = len(th) // 2
    return tableau(y, u, n) @ np.column_stack([th[:n], th[n:]]).ravel()


F, B, TH, POLES, TEMPS = piece()
t = np.arange(N) * PAS
SUITE = binaire()
SIGNAUX = {"echelon": np.full(N, 0.3), "sinus": 0.3 * np.sin(2 * np.pi * t / 4), "suite": SUITE}
h = np.arange(144)
JOUR = np.where(h < 36, -0.3, np.where(h < 48, 0.6, np.where(h < 102, -0.2, np.where(h < 132, 0.3, -0.3))))
VRAI = simuler(TH, JOUR)
sortie = {}
sortie["piece"] = dict(F=arrondi(F.ravel(), 4), b=arrondi(B, 3), theta=arrondi(TH, 4), poles=arrondi(POLES, 4),
                       lent_h=arrondi(TEMPS[0], 2), rapide_min=arrondi(TEMPS[1] * 60, 2), gain=arrondi((TH[2] + TH[3]) / (1 - TH[0] - TH[1]), 2))
sortie["jour"] = dict(min=arrondi(VRAI.min()), max=arrondi(VRAI.max()), typique=arrondi(typique(VRAI)))

# --- Un sinus seul : une machine à un seul temps donne le même régime, pas le même échelon.
z = np.exp(1j * 2 * np.pi * PAS / 4)
H = (TH[2] / z + TH[3] / z**2) / (1 - TH[0] / z - TH[1] / z**2)
f = np.sin(-np.angle(H))  # machine d’ordre 1 : g/(z − f), même module et même phase
# y[k] = f y[k−1] + g u[k−1], g réel : Im(H (z − f)) = 0
f = (H * z).imag / H.imag
g = (H * (z - f)).real
jumelle = np.array([f, g])
long = np.full(N, 0.3)
sortie["sinus_seul"] = dict(amplitude=arrondi(0.3 * abs(H)), retard_min=arrondi(-np.angle(H) / (2 * np.pi) * 240, 1), f=arrondi(f, 4), g=arrondi(g, 3),
                            gain_jumelle=arrondi(g / (1 - f), 1), echelon_piece=arrondi(simuler(TH, long)[-1], 2), echelon_jumelle=arrondi(simuler(jumelle, long)[-1], 2))

# --- Ce que chaque signal apprend : marges à 95 % sur G, X, Ca, Cm, et doute sur la nouvelle journée (bruit 0,2 °C, structure juste).
P0 = np.log([0.04, 0.2, 0.10, 1.34])


def reponse(p, u, pas=PAS):
    return simuler(piece(*np.exp(p), h=pas)[2], u)


def sensibilites(u, pas=PAS, p=P0):
    return np.column_stack([(reponse(p + 1e-4 * e, u, pas) - reponse(p - 1e-4 * e, u, pas)) / 2e-4 for e in np.eye(4)])


JV = sensibilites(JOUR)


def doute(u, pas=PAS):
    C = SIGMA**2 * np.linalg.inv(sensibilites(u, pas).T @ sensibilites(u, pas))
    y = simuler(piece(h=pas)[2], u)
    ex = float(np.abs(y).max())
    d = float(np.sqrt(np.sum((JV @ C) * JV) / len(JOUR)))
    return dict(air=[arrondi(y.min()), arrondi(y.max())], marges=arrondi(196 * np.sqrt(np.diag(C)), 1), doute=arrondi(d, 3),
                meme_excursion=arrondi(d * ex / 3, 3), amplitude_w=arrondi(1000 * np.abs(u).max() * 3 / ex, 0))


sortie["signaux"] = {k: doute(u) for k, u in SIGNAUX.items()}
sortie["signaux"]["sinus_energie"] = doute(SIGNAUX["sinus"] * np.sqrt(2))
sortie["carres"] = [dict(h=k / 6, **{c: v for c, v in doute(0.3 * np.where((np.arange(N) // k) % 2 == 0, 1.0, -1.0)).items() if c in ("meme_excursion", "doute")}) for k in (3, 6, 12, 24, 42, 63, 126)]
for q in sortie["carres"]:
    q["h"] = arrondi(q["h"], 1)
sortie["suite"] = dict(bits=arrondi(SUITE[::4][:12] / 0.3, 0), plus=int(np.sum(SUITE[::4] > 0)), moins=int(np.sum(SUITE[::4] < 0)), duree_h=arrondi(N / 6, 0),
                       plus_long_h=arrondi(max(map(len, "".join("+" if v > 0 else "-" for v in SUITE).split("-"))) / 6, 0))

# Marge de sécurité de la suite : les 63 départs possibles dans son cycle.
depart = [np.abs(simuler(TH, np.roll(SUITE, 4 * k))).max() for k in range(63)]
sortie["marge"] = dict(depart=arrondi([min(depart), np.median(depart), max(depart)]), departs_dehors=int(np.sum(np.array(depart) > 3)))
# La même suite, avec un autre créneau : doute à air égal (3 °C).
sortie["creneaux"] = [dict(min=10 * c, doute=doute(np.resize(binaire(tenue=c), N))["meme_excursion"]) for c in (1, 3, 4, 6, 8, 12)]

# --- Biais des moindres carrés, ordre 2 : bruit sur la mesure, ou bruit dans l’équation.
ALLER = lambda e: lfilter([1.0], np.r_[1, -TH[:2]], e)
sortie["sans_bruit"] = arrondi(ajuster(simuler(TH, SUITE), SUITE, 2)[0][1], 4)
sortie["biais"] = []
for fois in (1, 10):
    u = np.tile(SUITE, fois)
    y = simuler(TH, u)
    for ou in ("mesure", "equation"):
        T = np.array([ajuster(y + (e if ou == "mesure" else ALLER(e)), u, 2)[0][1] for e in rng.normal(0, SIGMA, (200, len(u)))])
        sortie["biais"].append(dict(fois=fois, bruit=ou, moyenne=arrondi(T.mean(0), 2), ecart_type=arrondi(T.std(0), 3), gain=arrondi(np.median((T[:, 2] + T[:, 3]) / (1 - T[:, 0] - T[:, 1])), 1)))


# Variables instrumentales : les anciens relevés sont remplacés, dans le premier facteur, par la sortie simulée d’un modèle : d’ordre 12 au départ, puis le modèle trouvé, quatre tours.
y, VI = simuler(TH, SUITE), []
for z in y + rng2.normal(0, SIGMA, (200, N)):
    w, A = ajuster(z, SUITE, 12)[0][-1], tableau(z, SUITE, 2)
    for _ in range(4):
        V = tableau(simuler(w, SUITE), SUITE, 2)
        w = np.linalg.solve(V.T @ A, V.T @ z)[[0, 2, 1, 3]]
    VI.append(w)
sortie["instrumentales"] = dict(mediane=arrondi(np.median(VI, 0), 2), erreur=arrondi(np.median([typique(simuler(w, JOUR) - VRAI) for w in VI]), 2))

# --- Ordre et signal : résidu à un pas et erreur en simulation libre sur la nouvelle journée.
ORDRES = (1, 2, 4, 8, 12)
sortie["ordres"] = {}
naif = []
for nom, u in SIGNAUX.items():
    y, res = simuler(TH, u), []
    for _ in range(200):
        th = ajuster(y + rng.normal(0, SIGMA, N), u, 12)[0]
        zj = VRAI + rng.normal(0, SIGMA, 144)
        naif.append(typique(zj[1:] - zj[:-1]))
        res.append([(typique(zj - un_pas(th[n - 1], zj, JOUR)), typique(simuler(th[n - 1], JOUR) - VRAI)) for n in ORDRES])
    q = np.quantile(np.array(res), [0.05, 0.5, 0.95], axis=0)
    sortie["ordres"][nom] = [dict(n=n, un_pas=arrondi(q[1, i, 0]), libre=arrondi(q[:, i, 1])) for i, n in enumerate(ORDRES)]
sortie["naif"] = arrondi(np.median(naif))
# L’échelon ramené à 3 °C d’air, comme la suite.
u = np.full(N, 0.3 * 3 / simuler(TH, SIGNAUX["echelon"]).max())
y = simuler(TH, u)
q = np.median([[typique(simuler(th[n - 1], JOUR) - VRAI) for n in ORDRES] for th in (ajuster(z, u, 12)[0] for z in y + rng2.normal(0, SIGMA, (200, N)))], 0)
sortie["echelon_3_degres"] = [dict(n=n, libre=arrondi(v)) for n, v in zip(ORDRES, q)]
# Ce que devient l’équation d’ordre 8 : ses huit a, en moyenne sur 200 essais.
sortie["ordre8_a"] = arrondi(np.mean([ajuster(z, SUITE, 8)[0][-1][:8] for z in simuler(TH, SUITE) + rng2.normal(0, SIGMA, (200, N))], 0))

# --- Pas d’échantillonnage : même essai de 42 h, même bruit par relevé.
sortie["pas"] = []
for mn in (1, 10, 40):
    pas = mn / 60
    th, k = piece(h=pas)[2], 40 // mn
    u = np.repeat(SUITE[::4], k)
    y, v = simuler(th, u), np.repeat(JOUR[::4] if mn == 40 else JOUR, max(1, 10 // mn))
    vrai, e = simuler(th, v), []
    for _ in range(60):
        w = ajuster(y + rng.normal(0, SIGMA, len(u)), u, 2)[0]
        e.append(typique(simuler(w[1], v) - vrai))
    sortie["pas"].append(dict(min=mn, releves=len(u), poles=arrondi(piece(h=pas)[3], 3), change=arrondi(typique(np.diff(y)), 2), ordre2=arrondi(np.median(e)), marges=arrondi(196 * SIGMA * np.sqrt(np.diag(np.linalg.inv(sensibilites(u, pas).T @ sensibilites(u, pas)))), 1)))

# --- Critères : vingt ordres possibles, 200 essais.
def criteres(S, m):
    p = 2 * np.arange(1, len(S) + 1)
    return m * np.log(S / m) + 2 * p, m * np.log(S / m) + p * np.log(m)


y0 = simuler(TH, SUITE)
sortie["criteres"] = {}
for ou in ("mesure", "equation"):
    o, j = [], []
    for e in rng.normal(0, SIGMA, (200, N)):
        th, S = ajuster(y0 + (e if ou == "mesure" else ALLER(e)), SUITE, 20)
        o.append([int(np.argmin(c)) + 1 for c in criteres(S, N)])
        j.append([typique(simuler(th[k - 1], JOUR) - VRAI) for k in o[-1]])
    o = np.array(o)
    sortie["criteres"][ou] = dict(aic=arrondi(np.quantile(o[:, 0], [0.05, 0.5, 0.95]), 0), bic=arrondi(np.quantile(o[:, 1], [0.05, 0.5, 0.95]), 0), aic_2=arrondi(np.mean(o[:, 0] == 2) * 100, 1), bic_2=arrondi(np.mean(o[:, 1] == 2) * 100, 1), erreurs=arrondi(np.median(j, 0)))

# --- L’essai montré : le même bruit que le simulateur, écrit au centième.
BRUIT = np.round(np.random.default_rng(2026).normal(0, 1, N), 2)
sortie["bruit"] = [int(v) for v in np.rint(100 * BRUIT)]
sortie["simulateur"] = []
for nom, u in SIGNAUX.items():
    th, S = ajuster(simuler(TH, u) + SIGMA * BRUIT, u, 12)
    for n in ORDRES:
        s = simuler(th[n - 1], JOUR)
        sortie["simulateur"].append(dict(signal=nom, n=n, residu=arrondi(np.sqrt(S[n - 1] / N), 3), erreur=arrondi(typique(s - VRAI), 3), fin=arrondi(s[-1], 3)))
S = ajuster(simuler(TH, SUITE) + SIGMA * BRUIT, SUITE, 20)[1]
a, b = criteres(S, N)
sortie["courbe_criteres"] = dict(residu=arrondi(np.sqrt(S / N), 4), aic=arrondi(a - a.min(), 1), bic=arrondi(b - b.min(), 1))

# --- Duel : ajuster directement la physique, par simulation, contre l’ordre choisi de trois façons.
def deux_masses(p):
    """a₁, a₂, b₁, b₂ pour un lot de paramètres (logarithmes de G, X, Ca, Cm)."""
    G, X, Ca, Cm = np.exp(np.moveaxis(p, -1, 0))
    a, b, c, d = -3.6 * (G + X) / Ca, 3.6 * X / Ca, 3.6 * X / Cm, -3.6 * X / Cm
    m, q = (a + d) / 2, np.sqrt((a - d) ** 2 / 4 + b * c)
    e1, e2 = np.exp((m + q) * PAS), np.exp((m - q) * PAS)
    F00, F01 = ((a - m + q) * e1 - (a - m - q) * e2) / (2 * q), b * (e1 - e2) / (2 * q)
    F10, F11 = c * (e1 - e2) / (2 * q), ((d - m + q) * e1 - (d - m - q) * e2) / (2 * q)
    b0, b1 = (1 - F00 - F01) / G, (1 - F10 - F11) / G
    return np.stack([F00 + F11, -e1 * e2, b0, F01 * b1 - F11 * b0])


def lot(th, u):
    """Simulation libre de tout un lot de modèles d’ordre 2 ; le temps est le dernier axe."""
    a1, a2, b1, b2 = th
    y, w = [np.zeros_like(a1), b1 * u[0]], u.tolist()
    for k in range(2, len(w)):
        y.append(a1 * y[-1] + a2 * y[-2] + (b1 * w[k - 1] + b2 * w[k - 2]))
    return np.stack(y, -1)


def physique(Z, u, p0=P0, tours=25):
    """Gauss-Newton amorti, un essai par ligne de Z ; départ : des valeurs plausibles, fausses de 30 à 50 %."""
    n, m = len(p0), len(Z)
    p, mu, h = np.tile(p0 + 0.4 * np.array([1, -1, 1, -1])[:n], (m, 1)), np.full(m, 1e-3), 1e-5
    r = Z - lot(deux_masses(p), u)
    S = np.sum(r * r, 1)
    for _ in range(tours):
        E = h * np.concatenate([np.eye(n), -np.eye(n)])
        y = lot(deux_masses(p[:, None] + E), u)
        J = (y[:, :n] - y[:, n:]) / (2 * h)
        A, g = np.einsum("mit,mjt->mij", J, J), np.einsum("mit,mt->mi", J, r)
        q = np.clip(p + np.linalg.solve(A + mu[:, None, None] * np.eye(n), g[..., None])[..., 0], -8, 4)
        s = Z - lot(deux_masses(q), u)
        T = np.sum(s * s, 1)
        ok = T <= S
        p, r, S, mu = np.where(ok[:, None], q, p), np.where(ok[:, None], s, r), np.where(ok, T, S), np.where(ok, np.maximum(mu / 10, 1e-9), np.minimum(mu * 10, 1e9))
    return p, np.sqrt(S / len(u))


def recule(x, i):
    return np.concatenate([np.zeros((len(x), i)), x[:, : x.shape[1] - i]], 1)


def filtre(a, x):
    """y[k] = x[k] + a₁ y[k−1] + … + aₙ y[k−n], pour tout un lot ; le temps est le dernier axe."""
    n, X = a.shape[-1], np.moveaxis(x, -1, 0)
    y, a = np.zeros((len(X) + n, *X.shape[1:])), np.moveaxis(a, -1, 0)[::-1]
    for k in range(len(X)):
        y[k + n] = X[k] + (a * y[k : k + n]).sum(0)
    return np.moveaxis(y[n:], 0, -1)


def libre(w, u):
    n = w.shape[1] // 2
    return filtre(w[:, :n], sum(w[:, [n + i]] * decale(u, i + 1) for i in range(n)))


def simulee(Z, u, n, X, tours=25):
    """Équation d’ordre n, sans aucune physique, ajustée comme elle : en simulant toute la courbe. Départ : variables instrumentales (X)."""
    m, U, I = len(Z), np.tile(u, (len(Z), 1)), np.eye(2 * n)
    colonnes = lambda y, v: np.stack([recule(q, i) for q in (y, v) for i in range(1, n + 1)], 1)
    with np.errstate(all="ignore"):
        V = colonnes(X, U)
        w = np.linalg.solve(V @ colonnes(Z, U).transpose(0, 2, 1) + 1e-9 * I, V @ Z[..., None])[..., 0]
        y = libre(w, u)
        perdu = ~(np.sum((Z - y) ** 2, 1) < 1e4)
        w[perdu], y[perdu] = 0, 0
        S, mu = np.sum((Z - y) ** 2, 1), np.full(m, 1e-3)
        for _ in range(tours):
            J = colonnes(*filtre(w[None, :, :n], np.stack([y, U])))
            H = J @ J.transpose(0, 2, 1)
            D = np.einsum("mii->mi", H) + 1e-9
            q = w + np.linalg.solve(H + (mu[:, None] * D)[..., None] * I, J @ (Z - y)[..., None])[..., 0]
            s = libre(q, u)
            T = np.sum((Z - s) ** 2, 1)
            ok = T <= S
            w, y, S, mu = np.where(ok[:, None], q, w), np.where(ok[:, None], s, y), np.where(ok, T, S), np.where(ok, np.maximum(mu / 10, 1e-9), np.minimum(mu * 10, 1e9))
    return w, np.sqrt(S / len(u))


def instruments(Z, u, n=12):
    return np.array([simuler(ajuster(z, u, n)[0][-1], u) for z in Z])


def ecart(Y, vrai):
    return np.sqrt(np.mean((Y - vrai) ** 2, 1))


def riche(u):
    """Mur en dix tranches, radiateur qui met dix minutes à chauffer : la vraie pièce, plus compliquée que tous les modèles physiques essayés."""
    n, sous = 12, 40
    A = np.zeros((n, n))
    Cm, k = 0.134, 6.0
    def lien(i, j, c, ci, cj):
        A[i, i] -= 3.6 * c / ci; A[i, j] += 3.6 * c / ci; A[j, j] -= 3.6 * c / cj; A[j, i] += 3.6 * c / cj
    A[0, 0] -= 3.6 * 0.04 / 0.1
    lien(0, 1, 1 / (1 / 0.3 + 0.5 / k), 0.1, Cm)
    for i in range(1, 10):
        lien(i, i + 1, k, Cm, Cm)
    A[0, 11], A[11, 11] = 36.0, -6.0
    M = np.linalg.solve(np.eye(n) - A * PAS / sous / 2, np.eye(n) + A * PAS / sous / 2)
    c = np.linalg.solve(np.eye(n) - A * PAS / sous / 2, np.eye(n)[:, 11] * 6 * PAS / sous)
    x, y = np.zeros(n), []
    Mk, ck = np.eye(n), np.zeros(n)
    for _ in range(sous):
        Mk, ck = M @ Mk, M @ ck + c
    for v in u:
        y.append(x[0])
        x = Mk @ x + ck * v
    return np.array(y)


F0, B0 = F.ravel().tolist(), B.tolist()
SECOUSSE = np.linalg.cholesky(np.array([[0.0810, 0.0044], [0.0044, 0.0038]]))


def secouee(u):
    w = rng.normal(size=(len(u), 2)) @ SECOUSSE.T
    x0 = x1 = 0.0
    y = []
    for v, (w0, w1) in zip(u.tolist(), w.tolist()):
        y.append(x0)
        x0, x1 = F0[0] * x0 + F0[1] * x1 + B0[0] * v + w0, F0[2] * x0 + F0[3] * x1 + B0[1] * v + w1
    return np.array(y)


juste = lambda u: simuler(TH, u)
retard = lambda u: simuler(TH, decale(u, 3))
MONDES = [("juste", juste, juste, N), ("riche", riche, riche, N), ("retard", retard, retard, N), ("secousses", secouee, juste, N), ("court", juste, juste, 72)]
sortie["duel"] = []
DIX = np.repeat([0.6, -0.6], 720)  # dix jours, deux fois plus fort que l’essai
for nom, monde, demain, m in MONDES:
    u, vrai, E, O, X = SUITE[:m], demain(JOUR), [], [], []
    c = m * 2 // 3
    Z = np.array([monde(u) for _ in range(100)]) + rng.normal(0, SIGMA, (100, m)) if nom == "secousses" else monde(u) + rng.normal(0, SIGMA, (100, m))
    for z in Z:
        th, S = ajuster(z, u, 20)
        X.append(simuler(th[min(12, m // 8) - 1], u))
        aic, bic = (int(np.argmin(k)) for k in criteres(S, m))
        tv = ajuster(z[:c], u[:c], 20)[0]
        val = int(np.argmin([typique((simuler(w, u) - z)[c:]) for w in tv]))
        E.append([typique(simuler(th[k], JOUR) - vrai) for k in (1, aic, bic, val)])
        O.append([aic + 1, bic + 1, val + 1])
    p, r2 = physique(Z, u, tours=25 if nom == "retard" else 15)
    L = [simulee(Z, u, n, np.array(X), 10 if n < 4 else 14) for n in range(1, 6)]
    k = np.argmin([2 * m * np.log(r) + 2 * n * np.log(m) for n, (_, r) in enumerate(L, 1)], 0)
    E3 = np.array([ecart(libre(w, JOUR), vrai) for w, _ in L])
    E, R = np.array(E).T, [r2, L[1][1], np.array([r for _, r in L])[k, np.arange(100)]]
    E = [*E, ecart(lot(deux_masses(p), JOUR), vrai), E3[1], E3[k, np.arange(100)]]
    if nom == "juste":
        sortie["dix_jours"] = dict(physique=arrondi(np.median(ecart(lot(deux_masses(p), DIX), demain(DIX)))), simulee2=arrondi(np.median(ecart(libre(L[1][0], DIX), demain(DIX)))))
    if nom == "retard":
        essais = [physique(Z, decale(u, d), tours=15) for d in range(1, 6)]
        d = np.argmin([k[1] for k in essais], 0)
        E.append(np.array([ecart(lot(deux_masses(essais[k][0][[i]]), decale(JOUR, k + 1)), vrai)[0] for i, k in enumerate(d)]))
        R.append(np.min([k[1] for k in essais], 0))
    E, R = np.array(E).T, np.array(R).T
    q = np.quantile(E, [0.5, 0.95], axis=0).T
    noms = ["ordre2", "aic", "bic", "validation", "physique", "simulee2", "simulee", "physique_retard"]
    sortie["duel"].append(dict(monde=nom, releves=m, **{k: arrondi(v) for k, v in zip(noms, q)}, ordres=arrondi(np.median(O, 0), 0), ordre_simulee=arrondi(np.median(k) + 1, 0), residus=arrondi(np.median(R, 0)),
                               physique_gagne=arrondi(np.mean(E[:, 4] < E[:, 3]) * 100, 0)))
# Très peu de relevés : le début de l’essai, 4 h puis 8 h. La physique part de deux jeux de valeurs plausibles différents.
sortie["peu"] = []
for m in (24, 48):
    u = SUITE[:m]
    Z = simuler(TH, u) + rng2.normal(0, SIGMA, (600, m))
    w = simulee(Z, u, 2, instruments(Z, u, m // 8), 40)[0]
    p, q = (physique(Z, u, p0=P0 + d * np.array([1, -1, 1, -1]))[0] for d in (0, -0.8))
    sortie["peu"].append(dict(heures=m // 6, simulee2=arrondi(np.median(ecart(libre(w, JOUR), VRAI))), **{c: arrondi(np.median(ecart(lot(deux_masses(v), JOUR), VRAI))) for c, v in (("physique", p), ("physique_autre_depart", q))}))
# Un essai, un ajustement physique : les paramètres trouvés.
p = physique((simuler(TH, SUITE) + SIGMA * BRUIT)[None], SUITE)[0][0]
sortie["direct"] = dict(G=arrondi(1000 * np.exp(p[0]), 1), X=arrondi(1000 * np.exp(p[1]), 1), Ca=arrondi(np.exp(p[2]), 4), Cm=arrondi(np.exp(p[3]), 3), theta=arrondi(piece(*np.exp(p))[2], 3), erreur=arrondi(typique(reponse(p, JOUR) - VRAI), 3))

# --- Moindres carrés récursifs : l’échange avec le mur tombe de 200 à 80 W/K après 42 h ; bruit dans l’équation, 0,1 °C.
def recursif(X, z, lam, p0=100.0):
    """X : essais × relevés × colonnes. Tous les essais avancent ensemble."""
    m, n, c = X.shape
    w, P, W, D = np.zeros((m, c)), np.tile(p0 * np.eye(c), (m, 1, 1)), [], []
    for k in range(n):
        x = X[:, k]
        Px = np.einsum("mij,mj->mi", P, x)
        K = Px / (lam + np.sum(x * Px, 1))[:, None]
        w = w + K * (z[:, k] - np.sum(x * w, 1))[:, None]
        P = (P - K[:, :, None] * Px[:, None, :]) / lam
        P = (P + P.transpose(0, 2, 1)) / 2
        W.append(w)
        D.append(np.sqrt(P[:, 1, 1]))
    return np.array(W).transpose(1, 0, 2), np.array(D).T


APRES = piece(X=0.08)[2]
u3 = np.tile(SUITE, 3)


def change(e):
    y = np.zeros_like(e)
    for k in range(e.shape[1]):
        q = TH if k < N else APRES
        y[:, k] = e[:, k] + sum(q[i] * y[:, k - 1 - i] + q[2 + i] * u3[k - 1 - i] for i in range(2) if k > i)
    return y


Y = change(rng.normal(0, 0.1, (100, len(u3))))
X3 = np.array([tableau(y, u3, 2) for y in Y])
sortie["oubli"] = dict(avant=arrondi(TH[2], 2), apres=arrondi(APRES[2], 2), theta_apres=arrondi(APRES, 3), suivi=[])
for lam in (1.0, 0.98, 0.9):
    W = recursif(X3, Y, lam)[0][:, :, 1]
    sortie["oubli"]["suivi"].append(dict(lam=lam, moyenne=arrondi(W[:, [251, 299, 359, 503]].mean(0)), ecart_type=arrondi(W[:, 503].std())))
    if lam != 0.9:
        sortie["oubli"][f"trace_{lam}"] = arrondi(W[0, ::6], 2)
X = X3[:1, :N]
sortie["recursif"] = dict(en_ligne=arrondi(recursif(X, Y[:1, :N], 1.0, 1e6)[0][0, -1], 4), en_bloc=arrondi(np.linalg.lstsq(X[0], Y[0, :N], rcond=None)[0], 4),
                          ecart_depart_100=arrondi(np.median([np.abs(w - np.linalg.lstsq(x, z, rcond=None)[0]).max() for w, x, z in zip(recursif(X3[:, :N], Y[:, :N], 1.0)[0][:, -1], X3[:, :N], Y[:, :N])]), 3))
# Chauffage constant ensuite : la marge explose si l’on oublie. Tableau sans bruit : seule P est regardée.
u0 = np.r_[SUITE, np.zeros(504)]
y = simuler(TH, u0) + ALLER(rng.normal(0, 0.1, len(u0)))
X = tableau(y, u0, 2)[None]
sortie["silence"] = [dict(lam=lam, doute=arrondi(0.1 * recursif(X, y[None], lam)[1][0, [251, 395, 539]], 3)) for lam in (1.0, 0.98)]

# --- Thermostat proportionnel : u = −0,1 y, secousses de la leçon sur le filtre de Kalman.
def boucle(ajout):
    x, U, Z = np.zeros(2), [], []
    for k, w in enumerate(rng.normal(size=(N, 3))):
        z = x[0] + SIGMA * w[2]
        v = -0.1 * z + ajout[k]
        Z.append(z); U.append(v)
        x = F @ x + B * v + SECOUSSE @ w[:2]
    return np.array(Z), np.array(U)


z, v = boucle(np.zeros(N))
sortie["boucle"] = dict(pente=arrondi(np.polyfit(v, z, 1)[0], 1), rang=int(np.linalg.matrix_rank(tableau(z, v, 2), tol=1e-6)), vrai_gain=arrondi(1 / 0.04, 0))
z, v = boucle(SUITE)
sortie["boucle"]["rang_avec_suite"] = int(np.linalg.matrix_rank(tableau(z, v, 2), tol=1e-6))
# Thermostat et suite ensemble, bruit seulement sur le thermomètre : a₁ moyen des moindres carrés, ordre 2, 200 essais.
e = rng2.normal(0, SIGMA, (200, N))
x, Z, U = np.zeros((200, 2)), np.zeros((200, N)), np.zeros((200, N))
for k in range(N):
    Z[:, k] = x[:, 0] + e[:, k]
    U[:, k] = SUITE[k] - 0.1 * Z[:, k]
    x = x @ F.T + U[:, [k]] * B
sortie["boucle"]["a1_avec_suite"] = arrondi(np.mean([ajuster(z, v, 2)[0][1][0] for z, v in zip(Z, U)]))

if "--complet" in sys.argv:
    dit = lambda *a: print(*a, file=sys.stderr, flush=True)
    r3 = np.random.default_rng(5)
    Q = lambda e: [round(float(v), 2) for v in np.quantile(np.minimum(np.nan_to_num(e, nan=99, posinf=99), 99), [0.05, 0.5, 0.95])]
    dit("Peu de relevés, 1 000 essais, erreur sur la nouvelle journée (5 %, médiane, 95 %) : équation simulée d’ordre 2, puis physique avec trois départs")
    for m in (18, 24, 36, 48, 72):
        u = SUITE[:m]
        Z = simuler(TH, u) + r3.normal(0, SIGMA, (1000, m))
        w = simulee(Z, u, 2, instruments(Z, u, m // 8), 60)[0]
        with np.errstate(all="ignore"):
            dit(m // 6, "h", Q(ecart(libre(w, JOUR), VRAI)), *[Q(ecart(lot(deux_masses(physique(Z, u, p0=P0 + d * np.array([1, -1, 1, -1]))[0]), JOUR), VRAI)) for d in (0, -0.8, 0.6)])
    dit("Dix jours à ±600 W, 300 essais de 42 h : physique, équation simulée d’ordre 2, ordre choisi par BIC")
    for nom, monde in (("juste", juste), ("riche", riche), ("retard", retard)):
        Z = monde(SUITE) + r3.normal(0, SIGMA, (300, N))
        X = instruments(Z, SUITE)
        L = [simulee(Z, SUITE, n, X) for n in range(1, 6)]
        k = np.argmin([2 * N * np.log(r) + 2 * n * np.log(N) for n, (_, r) in enumerate(L, 1)], 0)
        E = np.array([ecart(libre(w, DIX), monde(DIX)) for w, _ in L])
        dit(nom, Q(ecart(lot(deux_masses(physique(Z, SUITE)[0]), DIX), monde(DIX))), Q(E[1]), Q(E[k, np.arange(300)]))
print(json.dumps(sortie, ensure_ascii=False))

# --- Séries de --complet (24 décembre 2026, environ 25 s en tout). Commande, depuis la racine du dépôt :
# uv run -q --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/identifier-un-systeme.py --complet > /dev/null
# (99 : le modèle trouvé diverge.)
# Peu de relevés, 1 000 essais, erreur sur la nouvelle journée (5 %, médiane, 95 %) : équation simulée d’ordre 2, puis physique avec trois départs
# 3 h [0.35, 1.3, 99.0] [0.19, 0.66, 1.11] [0.24, 0.83, 1.49] [0.14, 0.51, 1.06]
# 4 h [0.18, 0.83, 99.0] [0.16, 0.57, 0.98] [0.16, 0.71, 1.27] [0.12, 0.47, 0.9]
# 6 h [0.07, 0.28, 1.51] [0.07, 0.27, 0.91] [0.07, 0.27, 0.94] [0.07, 0.27, 0.67]
# 8 h [0.04, 0.1, 0.27] [0.04, 0.1, 0.27] [0.04, 0.1, 0.27] [0.04, 0.1, 0.27]
# 12 h [0.03, 0.07, 0.14] [0.03, 0.07, 0.14] [0.03, 0.07, 0.14] [0.03, 0.07, 0.14]
# Dix jours à ±600 W, 300 essais de 42 h : physique, équation simulée d’ordre 2, ordre choisi par BIC
# juste [0.06, 0.38, 1.1] [0.06, 0.38, 1.1] [0.06, 0.38, 1.1]
# riche [0.08, 0.55, 1.44] [0.08, 0.55, 1.44] [0.06, 0.4, 1.05]
# retard [2.67, 4.57, 6.97] [9.39, 9.76, 10.1] [0.06, 0.43, 1.01]
# Lecture : sous 6 h de relevés, la physique évite les modèles qui divergent, mais son erreur dépend du départ choisi ; à partir de 8 h, les deux se valent.
# Hors du domaine de l’essai, la physique n’apporte rien de plus que l’équation simulée.
