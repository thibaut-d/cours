# Nombres de la leçon « Commander un système ». Sortie : JSON, comparé au caractère près par verifier-code.
# x : écart à 20 °C, u : puissance (W), écarts comptés autour de 600 W et de 5 °C dehors. Pièce A : 40 W/K, 1,44 MJ/K. Pièce B : air 0,10 et mur 1,34 MJ/K, 200 W/K.
import json
import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from scipy.linalg import expm
from scipy.optimize import brentq

H, UMAX, THETA = 1 / 12, 1200.0, 0.25  # heures entre deux relevés, W, heures de retard
A2 = 3.6 * np.array([[-2.4, 2.0], [0.2 / 1.34, -0.2 / 1.34]])
B2 = np.array([0.036, 0.0])


def arrondi(v, d=2):
    if isinstance(v, (list, tuple, np.ndarray)):
        return [arrondi(w, d) for w in v]
    return round(float(v), d) + 0.0


def piece(n, h=H):
    """Passage exact d’un relevé au suivant : F, puis l’effet d’un watt et l’effet d’un degré dehors."""
    A, B = (np.array([[-0.1]]), np.array([[1 / 400, 0.1]])) if n == 1 else (A2, np.array([[0.036, 1.44], [0, 0]]))
    k = len(A)
    M = np.zeros((k + 2, k + 2))
    M[:k, :k], M[:k, k:] = A, B
    E = expm(M * h)
    return E[:k, :k], E[:k, k], E[:k, k + 1]


def boucle(n, Td, bruit=None, loi="pid", kp=0.0, ki=0.0, kd=0.0, hy=0.5, retard=3, consigne=0.0, depart=0.0, gel=True):
    """Toutes les boucles de la leçon ; lignes : réglages, colonnes : tirages du bruit. Rend l’écart de l’air et la puissance."""
    F, b, g = piece(n)
    bruit = np.zeros((1, len(Td))) if bruit is None else bruit
    kp, ki, kd, hy = [np.atleast_1d(np.asarray(q, float))[:, None] for q in (kp, ki, kd, hy)]
    Td = np.asarray(Td, float)
    Td = Td[:, :, None] if Td.ndim == 2 else Td[:, None, None]  # une colonne par météo
    R = (max(max(len(q) for q in (kp, ki, kd, hy)), Td.shape[1]), len(bruit))
    r = np.broadcast_to(consigne, len(Td))
    x = np.full((len(F),) + R, float(depart))
    I = np.zeros(R)
    file = [np.full(R, 600.0)] * (retard + 1)
    f = x[0].copy()
    marche = np.zeros(R, bool)
    tf = np.where(kp > 0, kd / np.maximum(kp, 1e-9) / 2, 0)
    a = tf / (tf + H)
    X, U = np.empty((len(Td),) + R), np.empty((len(Td),) + R)
    for k in range(len(Td)):
        y = x[0] + bruit[:, k]
        e = r[k] - y
        if loi == "rien":
            u = np.full(R, 600.0)
        elif loi == "tor":
            marche = np.where(e > hy, True, np.where(e < -hy, False, marche))
            u = UMAX * marche
        else:
            fn = a * f + (1 - a) * y
            v = 600 + kp * e + I - kd * (fn - f) / H
            f = fn
            u = np.clip(v, 0, UMAX)
            bloque = (v != u) & ((v > u) == (e > 0))
            I = I + np.where(bloque & gel, 0, ki * e * H)
        X[k], U[k] = x[0], u
        file.append(u)
        du, dT = file[-1 - retard] - 600, Td[k] - 5
        x = np.stack([sum(F[i, j] * x[j] for j in range(len(F))) + b[i] * du + g[i] * dT for i in range(len(F))])
    return X, U


def meteo(jours, debut, duree, baisse):
    t = np.arange(jours * 288) * H
    return 5 + 3 * np.cos(2 * np.pi * (t - 15) / 24) - baisse * np.clip((t - debut) / duree, 0, 1)


def reponse(n, w):
    """Air par watt, en régime sinusoïdal."""
    s = 1j * w
    return 1 / (40 * (1 + 10 * s)) if n == 1 else 0.036 * (s - A2[1, 1]) / (s * s - np.trace(A2) * s + np.linalg.det(A2))


def marges(n, kp, ki, theta=THETA):
    """Marge de phase (°) et marge de gain. Phase continue : suivie depuis les très basses fréquences."""
    w = np.geomspace(1e-3, 60, 6000)
    L = (kp + ki / (1j * w)) * reponse(n, w) * np.exp(-1j * w * theta)
    gain, phase = np.abs(L), np.unwrap(np.angle(L))
    bas = np.argmax(phase < -np.pi)
    mg = 1 / np.interp(-np.pi, [phase[bas], phase[bas - 1]], [gain[bas], gain[bas - 1]])
    if gain[0] < 1:
        return 180.0, mg
    c = np.argmax(gain < 1)
    return 180 + np.degrees(np.interp(1.0, [gain[c], gain[c - 1]], [phase[c], phase[c - 1]])), mg


S = {}
rien = np.full(288, -5.0)
S["libre"] = {str(h): arrondi(20 - 10 * (1 - np.exp(-h / 10)), 2) for h in (5, 10, 24)}
S["p"] = [{"kp": k, "ecart": arrondi(400 / (40 + k), 2), "fin": arrondi(20 + boucle(1, np.full(1440, -5.0), kp=k)[0][-1, 0, 0], 2)} for k in (160, 400, 800)]
X, _ = boucle(1, np.full(1440, -5.0), kp=400, ki=100)
S["i"] = {"creux": arrondi(20 + X[:, 0, 0].min(), 2), "creux_h": arrondi(X[:, 0, 0].argmin() * H, 1), "fin": arrondi(20 + X[-1, 0, 0], 2)}
X, _ = boucle(1, 5 - np.arange(12 * 14) * H, kp=400, ki=100)
S["rampe"] = {"apres_14h": arrondi(-X[-1, 0, 0], 2)}
a = 0.6
S["bruit_d"] = {"brut": arrondi(100 * 0.2 * np.sqrt(2) / H, 0), "filtre": arrondi(100 * 0.2 * np.sqrt(2 * (1 - a) ** 2 / (1 + a)) / H, 0), "p": 80}
X, U = boucle(1, np.full(864, 5.0), loi="tor", hy=0.5)
fin, puissance = X[288:, 0, 0], U[288:, 0, 0]
S["tor"] = {"min": arrondi(20 + fin.min(), 2), "max": arrondi(20 + fin.max(), 2), "allumages_jour": arrondi((np.diff(puissance) > 0).sum() / 2, 1)}
S["emballement"] = {}
for nom, gel in (("sans", False), ("avec", True)):
    X, U = boucle(1, np.full(864, 0.0), kp=400, ki=100, depart=-8.0, gel=gel)
    x, u = X[:, 0, 0], U[:, 0, 0]
    somme = np.cumsum(-100 * x * H)
    S["emballement"][nom] = {} if gel else {"i_arrivee": arrondi(somme[(x > 0).argmax()], -2), "max_h": arrondi(x.argmax() * H, 2), "arrive_h": arrondi((x > 0).argmax() * H, 2)}
    S["emballement"][nom] |= {"max": arrondi(20 + x.max(), 2), "proche_h": arrondi((x > -0.5).argmax() * H, 2), "plein_h": arrondi((u < UMAX).argmax() * H, 2)}

S["limite_gain"] = []
for n in (1, 2):
    for th in (0.25, 0.5, 1.0):
        w = np.linspace(0.05, 30, 60000)
        P = reponse(n, w) * np.exp(-1j * w * th)
        i = np.argmax(np.unwrap(np.angle(P)) < -np.pi)
        S["limite_gain"].append({"piece": n, "retard": th, "w": arrondi(w[i], 2), "kp": arrondi(1 / abs(P[i]), 0)})
S["marges"] = [{"piece": n, "kp": k, "ki": i, "retard": th, "phase": arrondi(marges(n, k, i, th)[0], 0), "gain": arrondi(marges(n, k, i, th)[1], 1)}
               for n, k, i, th in ((1, 800, 400, 0.25), (1, 800, 400, 0.5), (1, 800, 400, 1.0), (1, 400, 100, 0.25), (2, 400, 100, 0.25))]


def lue(n, w, th=3, kp=1.0, ki=0.0, kd=0.0):
    """Boucle ouverte avec une lecture toutes les 5 min ; th : retard en lectures. Rend le gain et la phase continue (°)."""
    z = np.exp(1j * w * H)
    F, b, _ = piece(n)
    G = b[0] / (z - F[0, 0]) if n == 1 else (b[0] * (z - F[1, 1]) + F[0, 1] * b[1]) / ((z - F[0, 0]) * (z - F[1, 1]) - F[0, 1] * F[1, 0])
    al = kd / (kd + 2 * kp * H)
    L = (kp + ki * H / (z - 1) + kd / H * (1 - al) * (z - 1) / (z - al)) * G * z ** (-1.0 * th)
    return np.abs(L), np.degrees(np.unwrap(np.angle(L)))


def limite_lue(n, th):
    w = np.linspace(0.05, 30, 30000)
    gain, phase = lue(n, w, th)
    i = np.argmax(phase < -180)
    return 1 / np.interp(-180, [phase[i], phase[i - 1]], [gain[i], gain[i - 1]])


S["limite_gain_lue"] = [{"piece": n, "min": 5 * th, "kp": arrondi(limite_lue(n, th), 0)} for n in (1, 2) for th in (3, 6, 12)]
S["lecture"] = [{"h": arrondi(h, 3), "kp": arrondi(40 * (1 + np.exp(-h / 10)) / (1 - np.exp(-h / 10)), 0)} for h in (1.0, 0.5, 1 / 12)]

# Représentation d’état de la pièce B, sans retard ni limite sauf mention.
vp = np.linalg.eigvals(A2)
S["etat"] = {"A": arrondi(A2, 3), "B": arrondi(B2, 3), "poles": arrondi(np.sort(vp.real), 3), "temps_h": arrondi(np.sort(-1 / vp.real), 2), "AB": arrondi(A2 @ B2, 3)}
C = np.column_stack([B2, A2 @ B2])
S["etat"]["rang"] = int(np.linalg.matrix_rank(C))
jumeaux = 3.6 * np.array([[-2.4, 1.0, 1.0], [0.1 / 0.67, -0.1 / 0.67, 0], [0.1 / 0.67, 0, -0.1 / 0.67]])
b3 = np.array([0.036, 0, 0])
S["etat"]["rang_jumeaux"] = int(np.linalg.matrix_rank(np.column_stack([b3, jumeaux @ b3, jumeaux @ jumeaux @ b3])))


def placer(p1, p2):
    ka = (p1 + p2 + np.trace(A2)) / 0.036
    return np.array([ka, (p1 * p2 - np.linalg.det(A2)) / (0.036 * A2[1, 0]) - ka])


S["placement"] = []
for p in ((9.0, 1.0), (9.0, 0.5), (9.0, 2.0)):
    K = placer(*p)
    Af = A2 - np.outer(B2, K)
    N = -1 / np.linalg.solve(Af, B2)[0]
    S["placement"].append({"poles": arrondi(np.sort(np.linalg.eigvals(Af).real), 3), "K": arrondi(K, 0), "N": arrondi(N, 0), "ecart_-10": arrondi(400 / (40 + K.sum()), 2)})
# Aller de (17 ; 17) à (20 ; 20) en une heure, avec deux paliers d’une demi-heure ; puis en 12 h avec deux paliers de 6 h.
S["trajet"] = []
for duree in (1.0, 12.0, 24.0):
    F, b, _ = piece(2, duree / 2)
    u = np.linalg.solve(np.column_stack([F @ b, b]), -F @ F @ np.array([-3.0, -3.0]))
    S["trajet"].append({"h": duree, "u": arrondi(600 + u, 0)})

bas, haut = 1.0, 12.0  # la plus courte durée où deux paliers égaux tiennent sous 1 200 W
for _ in range(50):
    m = (bas + haut) / 2
    F, b, _g = piece(2, m / 2)
    u = 600 + np.linalg.solve(np.column_stack([F @ b, b]), -F @ F @ np.array([-3.0, -3.0]))
    bas, haut = (bas, m) if u.max() <= UMAX else (m, haut)
S["trajet_court"] = {"h": arrondi(haut, 1), "u": arrondi(u, 0)}
# Retour d’état avec 15 min de retard : la marge ; puis le mur, non mesuré, remplacé par l’air.
w = np.geomspace(1e-3, 60, 6000)
K = placer(9.0, 1.0)
L = (K[0] + K[1] * A2[1, 0] / (1j * w - A2[1, 1])) * reponse(2, w) * np.exp(-1j * w * THETA)
fi = np.unwrap(np.angle(L))
S["retour"] = {"phase": arrondi(180 + np.degrees(fi[np.argmax(abs(L) < 1)]), 0), "gain": arrondi(1 / abs(L[np.argmax(fi < -np.pi)]), 1), "air_seul": arrondi(K.sum(), 0)}


def etat(K, N, consigne, Td, heures, retard=0):
    """Retour d’état sans limite de puissance, vrai état connu."""
    F, b, g = piece(2)
    x, file, X = np.zeros(2), [0.0] * (retard + 1), []
    for _ in range(heures * 12):
        X.append(x[0])
        file.append(N * consigne - K @ x)
        x = F @ x + b * file[-1 - retard] + g * (Td - 5)
    return np.array(X)


X = etat(K, 465, 1.0, 5, 24)
S["retour"]["consigne_+1"] = {"pic": arrondi(X.max(), 2), "1h": arrondi(X[12], 2), "3h": arrondi(X[36], 2), "24h": arrondi(X[-1], 2)}
S["retour"]["dehors_-5"] = arrondi(etat(K, 465, 0.0, -5, 48)[-1], 2)
E = np.linalg.eig(A2 - np.outer(B2, K))  # la même demande, puissance ajustée en continu
t = np.linspace(0, 2, 2001)
repos = -np.linalg.solve(A2 - np.outer(B2, K), B2 * 465)
c = np.linalg.solve(E.eigenvectors, -repos)
y = repos[0] + np.exp(np.outer(t, E.eigenvalues)) @ (E.eigenvectors[0] * c)
S["retour"]["pic_continu"] = {"air": arrondi(y.max(), 2), "h": arrondi(t[y.argmax()], 2), "3h": arrondi(repos[0] + np.exp(3 * E.eigenvalues) @ (E.eigenvectors[0] * c), 2)}
X = etat(np.array([425.0, 0.0]), 465, 1.0, 5, 24, 3)
S["retour"]["air_a_la_place_du_mur_grandit"] = bool(abs(X[-24:] - 1).max() > 3 * abs(X[12:36] - 1).max())
# Duel. Règles écrites avant les calculs :
# réglages choisis sur deux jours d’essai (6 °C de moins en 6 h, dès 12 h ; 8 tirages) : plus petit écart typique dans la pire des pièces A et B ;
# marges exigées pour P, PI et PID, lectures comprises : 45° et 2,5 dans A et dans B ; mêmes Kp et Ki pour tous, le PID essaie en plus six Kd ;
# jugés sur trois autres jours, 40 autres tirages, 8 °C de moins en 12 h commençant à 24, 26… 46 h : temps hors de 19 à 21 °C, moyenne sur les douze débuts ;
# à moins d’un point : écart typique ; à moins de 0,02 °C : jeu égal, on garde le plus simple.
essai, DEBUTS = meteo(2, 12, 6, 6), tuple(range(24, 48, 2))
balayage = {d: np.column_stack([meteo(3, h, d, 8) for h in DEBUTS]) for d in (12, 1)}
be = 0.2 * np.random.default_rng(1).standard_normal((8, 576))
bj = 0.2 * np.random.default_rng(2026).standard_normal((40, 864))
typ = lambda X: np.sqrt((X**2).mean(axis=0)).mean(axis=1)
hors = lambda X: 100 * (abs(X) > 1).mean(axis=(0, 2))
W = np.geomspace(1e-2, 37, 1500)  # jusqu’à un demi-tour par lecture


def marges_lues(n, p, i, d, th=3):
    gain, phase = lue(n, W, th, p, i, d)
    coupe = gain[phase < -180]
    return 180 + phase[gain >= 1][-1] if (gain >= 1).any() else 180.0, 1 / coupe.max() if len(coupe) else 99.0


def admis(g, pieces):
    return g[[all(m[0] >= 45 and m[1] >= 2.5 for m in (marges_lues(n, *q) for n in pieces)) for q in g]]


def meilleur(g, pieces, loi="pid"):
    q = {"hy": g} if loi == "tor" else dict(zip(("kp", "ki", "kd"), g.T))
    return g[np.argmin(np.max([typ(boucle(n, essai, be, loi=loi, **q)[0]) for n in pieces], axis=0))]


KP, KI, KD = range(40, 210, 10), range(10, 110, 10), (1, 2, 3, 5, 8, 12)
HY = np.arange(1, 11) / 10
liste = {"p": [(p, 0, 0) for p in KP], "pi": [(p, i, 0) for p in KP for i in KI], "pid": [(p, i, d) for p in KP for i in KI for d in KD]}
choix = {nom: meilleur(admis(np.array(q, float), (1, 2)), (1, 2)) for nom, q in liste.items()} | {"tor": meilleur(HY, (1, 2), "tor")}


def reglage(nom, q):
    return {"loi": "rien"} if nom == "rien" else {"loi": "tor", "hy": q} if nom == "tor" else dict(zip(("kp", "ki", "kd"), q))


def juger(n, q, details=False):
    X, U = boucle(n, balayage[12], bj, **q)
    V = boucle(n, balayage[1], bj, **q)[0]
    h, p, pv = hors(X), abs(X).max(axis=(0, 2)), abs(V).max(axis=(0, 2))
    s = {"hors": arrondi(h.mean(), 1), "hors_bas": arrondi(h.min(), 1), "hors_haut": arrondi(h.max(), 1), "typique": arrondi(typ(X).mean(), 2), "pire": arrondi(p.max(), 1), "pire_1h": arrondi(pv.max(), 1),
         "hors_1h": arrondi(hors(V).max(), 1), "kwh": arrondi(U.mean() * 72 / 1000, 0)}
    if q["loi" if "loi" in q else "kp"] == "tor":
        a = (np.diff(U, axis=0) > 600).sum(axis=0).mean(axis=1) / 3
        s |= {"allumages": arrondi(a.mean(), 0), "allumages_max": arrondi(a.max(), 0)}
    return s | ({"par_debut": arrondi(h, 1), "pire_par_debut": arrondi(p, 1), "pire_1h_par_debut": arrondi(pv, 1)} if details else {})


S["debuts"] = list(DEBUTS)
S["duel"] = {}
for nom in ("rien", "tor", "p", "pi", "pid"):
    q = reglage(nom, choix.get(nom))
    S["duel"][nom] = {"reglage": arrondi(np.atleast_1d(choix.get(nom, 0)), 1)} | {f"piece{n}": juger(n, q, nom == "pi") for n in (1, 2)}
    if nom in liste:
        S["duel"][nom]["marges"] = [[arrondi(v, d) for v, d in zip(marges_lues(n, *choix[nom]), (0, 1))] for n in (1, 2)]
# La pièce A seule : mêmes règles, avec une liste de PI plus vifs ; et le relais à ±0,2 °C, choisi après coup pour ses allumages.
vifs = admis(np.array([(p, i, 0) for p in range(100, 850, 50) for i in range(50, 450, 50)], float), (1,))
vif, seuil = meilleur(vifs, (1,)), meilleur(HY, (1,), "tor")
S["piece_A_seule"] = {"pi": {"reglage": arrondi(vif, 0)} | juger(1, reglage("pi", vif)), "tor": {"reglage": arrondi(seuil, 1)} | juger(1, reglage("tor", seuil)), "tor_02": juger(1, reglage("tor", 0.2), True)}
h = hors(boucle(2, np.tile(balayage[12], len(HY)), bj[:5], loi="tor", hy=np.repeat(HY, 12))[0]).reshape(-1, 12).mean(axis=1)
S["tor_B"] = [{"hy": float(s), "hors": arrondi(v, 0)} for s, v in zip(HY, h)]
S["meteo"] = {"min": arrondi(balayage[12].min(), 1), "max": arrondi(balayage[12].max(), 1)}
kp, ki, _k = choix["pi"]
S["reponse"] = {"marges": [arrondi(marges(n, kp, ki), 1) for n in (1, 2)], "retard_60": [arrondi(abs(boucle(n, balayage[12], bj, kp=kp, ki=ki, retard=12)[0]).max(), 1) for n in (1, 2)]}
S["reponse"]["fronts"] = []  # 24 débuts, heure par heure
DUREES = (1, 3, 6, 12, 24)
M = np.column_stack([meteo(3, h, d, 8) for d in DUREES for h in range(24, 48)])
P = [abs(boucle(n, M, bj, kp=kp, ki=ki)[0]).max(axis=(0, 2)).reshape(-1, 24).max(axis=1) for n in (1, 2)]
S["reponse"]["fronts"] = [{"h": d, "pire": [arrondi(P[0][i], 1), arrondi(P[1][i], 1)]} for i, d in enumerate(DUREES)]
S["reponse"]["grand_froid"] = arrondi(20 + boucle(1, np.full(2880, -15.0), kp=kp, ki=ki)[0][-1, 0, 0], 1)
# Retard supportable : marge de phase divisée par la pulsation où le gain vaut 1.
w = np.geomspace(1e-3, 60, 6000)
L = (800 + 400 / (1j * w)) * reponse(1, w)
c = w[np.argmax(abs(L) < 1)]
S["retard_max"] = {"w": arrondi(c, 2), "min": arrondi(60 * (np.pi + np.angle(L[np.argmax(abs(L) < 1)])) / c, 0)}
# Le simulateur : 17 °C au départ, 5 °C dehors, puis −5 °C après 12 h ; 36 h en tout.
Td = np.where(np.arange(433) < 144, 5.0, -5.0)
S["simulateur"] = []
for kp in (100, 400, 800, 1600):
    for ki in (0, 100, 400):
        for kd in (0, 100):
            for d in (0, 3, 6, 12):
                x = 20 + boucle(1, Td, kp=kp, ki=ki, kd=kd, retard=d, depart=-3.0)[0][:, 0, 0]
                q = {"kp": kp, "ki": ki, "kd": kd, "min": 5 * d, "bat": bool(np.ptp(x[-72:]) > 1)}
                if np.ptp(x[-72:]) < 0.2:
                    q |= {"max": arrondi(x[:144].max(), 2), "creux": arrondi(x[144:].min(), 2), "fin": arrondi(x[-1], 2)}
                S["simulateur"].append(q)
if __name__ == "__main__":
    print(json.dumps(S, ensure_ascii=False))
