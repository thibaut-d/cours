# Nombres de la leçon « Commande optimale et commande prédictive ». Sortie : JSON, comparé au caractère près par verifier-code.
# Chapitres 1 à 4 : pièce A, pas d’une heure (Euler, comme « Différentiation automatique ») : 0,9 par heure et 2,5 °C par kW. Duel : passage exact toutes les 5 min, règles de « Commander un système ».
import json
import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from scipy.linalg import expm, solve_discrete_are
from scipy.optimize import linprog

H, UMAX = 1 / 12, 1.2  # heures entre deux lectures ; kW


def arrondi(v, d=2):
    if isinstance(v, (list, tuple, np.ndarray)):
        return [arrondi(w, d) for w in v]
    return round(float(v), d) + 0.0


def piece(n, h=H):
    """Passage exact sur h heures : F, effet d’un kW, effet d’un degré dehors. n = 1 : pièce A ; n = 2 : pièce B, air et mur."""
    A = [[-0.1]] if n == 1 else [[-8.64, 7.2], [0.72 / 1.34, -0.72 / 1.34]]
    B = [[2.5, 0.1]] if n == 1 else [[36, 1.44], [0, 0]]
    E = expm(h * np.vstack([np.hstack([A, B]), np.zeros((2, n + 2))]))
    return E[:n, :n], E[:n, n], E[:n, n + 1]


def plan(x0, dehors, prix, lo, hi, a, b, umax=UMAX):
    """Plan le moins cher entre lo et hi, pièce à une masse ; une colonne par situation. Chaque heure trop froide est servie par la source la moins chère, pertes comprises.
    Si la limite basse est hors d’atteinte, chauffe autant que possible. Comparé à linprog dans « controle_plan »."""
    N, u = len(prix), np.zeros((len(prix), len(x0)))
    T = np.empty((N + 1, len(x0)))
    T[0] = x0
    for k in range(N):
        T[k + 1] = a * T[k] + (1 - a) * dehors[k]
    effet = b * a ** np.arange(N)[:, None]
    for k in range(1, N + 1):
        for j in sorted(range(k), key=lambda j: (prix[j] * a ** (j + 1 - k), -j)):
            manque = lo - T[k]
            if manque.max() <= 1e-12:
                break
            d = np.minimum(manque / effet[k - 1 - j], umax - u[j])
            if k - 1 > j:
                d = np.minimum(d, ((hi - T[j + 1 : k]) / effet[: k - 1 - j]).min(axis=0))
            d = np.maximum(d, 0)
            u[j] += d
            T[j + 1 :] += effet[: N - j] * d
    return u, T


def direct(x0, dehors, prix, lo, hi, a, b, peine=1000.0):
    """Le même problème par linprog, limite basse adoucie."""
    N = len(prix)
    G = np.array([[b * a ** (i - j) if j <= i else 0 for j in range(N)] for i in range(N)])
    libre = []
    for d in dehors:
        x0 = a * x0 + (1 - a) * d
        libre.append(x0)
    libre = np.array(libre)
    return linprog(np.r_[prix, np.full(N, peine)], np.block([[-G, -np.eye(N)], [G, np.zeros((N, N))]]), np.r_[libre - lo, hi - libre], bounds=[(0, UMAX)] * N + [(0, None)] * N).fun


S = {}
# --- Chapitres 1 et 2 : une heure à la fois, x écart (°C), u correction (kW), coût x² + R u².
a, b, R = 0.9, 2.5, 6.25
S["strategies"] = [{"K": k, "cout": arrondi((1 + R * k * k) / (1 - (a - b * k) ** 2), 2), "reste": arrondi(a - b * k, 2)} for k in (0.0, 0.1, 0.215, 0.36)]
S["bellman"], P = [], 1.0
for n in range(1, 7):
    K = a * b * P / (R + b * b * P)
    P = 1 + a * a * P * R / (R + b * b * P)
    S["bellman"].append({"n": n, "K": arrondi(K, 4), "P": arrondi(P, 4)})
S["poids"] = []
for r in (0.625, 6.25, 62.5):
    P = solve_discrete_are([[a]], [[b]], [[1]], [[r]])[0, 0]
    K = a * b * P / (r + b * b * P)
    S["poids"].append({"R": r, "K_W": arrondi(1000 * K, 0), "P": arrondi(P, 3), "reste": arrondi(a - b * K, 3), "ecart_-5": arrondi(0.4 / (0.04 + K), 2), "bute": arrondi(0.6 / K, 1)})
# Mode instable que le coût ne voit pas : x⁺ = 1,2 x + u, Q = 0, R = 1 ; puis horizon court sans coût final, Q = 1, R = 10.
P = 1.2**2 - 1
S["invisible"] = {"P": arrondi(P, 2), "K": arrondi(1.2 * P / (1 + P), 3), "reste": arrondi(1.2 - 1.2 * P / (1 + P), 3)}
S["horizon_instable"], P = [], 0.0
for n in range(1, 7):
    K = 1.2 * P / (10 + P)
    S["horizon_instable"].append({"N": n, "K": arrondi(K, 3), "reste": arrondi(1.2 - K, 3)})
    P = 1 + 1.44 * P * 10 / (10 + P)
P = solve_discrete_are([[1.2]], [[1]], [[1]], [[10]])[0, 0]
S["cout_final"] = {"P": arrondi(P, 2), "reste": arrondi(1.2 - 1.2 * P / (10 + P), 3)}
# Pièce B, une lecture toutes les 5 min ; seul l’écart de l’air compte.
F, bb, _ = piece(2)
S["lqr_B"] = []
for r in (0.625, 6.25, 62.5):
    P = solve_discrete_are(F, bb[:, None], np.diag([1.0, 0.0]) * H, [[r * H]])
    K = bb @ P @ F / (r * H + bb @ P @ bb)
    z = np.exp(1j * np.linspace(1e-3, np.pi, 40000))
    M = 1 / ((z - F[0, 0]) * (z - F[1, 1]) - F[0, 1] * F[1, 0])
    L = (K[0] * ((z - F[1, 1]) * bb[0] + F[0, 1] * bb[1]) + K[1] * (F[1, 0] * bb[0] + (z - F[0, 0]) * bb[1])) * M * z**-3
    fi = np.unwrap(np.angle(L))
    S["lqr_B"].append({"R": r, "K_W": arrondi(1000 * K, 0), "poles": arrondi(np.sort(np.log(np.linalg.eigvals(F - np.outer(bb, K)).real) / H), 2), "marge_gain_15min": arrondi(1 / abs(L[np.argmax(fi < -np.pi)]), 1), "marge_phase": arrondi(180 + np.degrees(fi[np.argmax(abs(L) < 1)]), 0)})


# --- Chapitres 3 à 5 : une journée, heure par heure, de 6 h à 6 h. Soir : 18 h à minuit.
def soir(h, dedans, dehors):
    return dedans if 18 <= h < 24 else dehors


def jour(N, prix_soir, froid, prevu=None, vrai=(0.9, 2.5)):
    """Horizon glissant de N heures. prevu : dehors selon la prévision ; vrai : la vraie pièce."""
    T, air, u = 19.0, [19.0], []
    for h in range(6, 30):
        hs = range(h, h + N)
        d = np.array([[(prevu or (lambda j: soir(j, froid, 5.0)))(j)] for j in hs])
        v = plan(np.array([T]), d, [soir(j, prix_soir, 10.0) for j in hs], 19.0, max(21.0, T), 0.9, 2.5)[0][0, 0]
        T = vrai[0] * T + (1 - vrai[0]) * soir(h, froid, 5.0) + vrai[1] * v
        air.append(T)
        u.append(v)
    avance = [6 + i for i in range(12) if u[i] > 0.56 + 1e-6]
    return {"debut": avance[0] if avance else None, "a18h": arrondi(air[12], 2), "min": arrondi(min(air), 2), "cout": arrondi(sum(soir(h, prix_soir, 10.0) * v for h, v in zip(range(6, 30), u)), 1)}


S["simulateur"] = [{"horizon": N, "prix": p, "froid": f} | jour(N, p, f) for f in (-5, -13) for p in (10, 11, 20, 40) for N in (1, 3, 6, 12)]
S["horizons"] = [{"N": N} | jour(N, 10, -13) for N in range(1, 11)]
# Chauffer tôt à prix égal : monter à 21 °C à partir de midi et y rester jusqu’à 18 h, puis laisser redescendre à 19 °C.
T, cout, cible = 19.0, 0.0, lambda h: 21.0 if 12 <= h < 18 else 19.0
for h in range(6, 30):
    d = soir(h, -5.0, 5.0)
    v = min(UMAX, max(0.0, (cible(h) - 0.9 * T - 0.1 * d) / 2.5))
    T, cout = 0.9 * T + 0.1 * d + 2.5 * v, cout + 10 * v
S["tot"] = {"cout": arrondi(cout, 1), "fin": arrondi(T, 2)}
S["stock"] = [{"h": h, "reste": arrondi(0.9**h, 3), "rapport": arrondi(0.9**-h, 3)} for h in range(1, 15)]
besoin = [19.0]
for _ in range(8):
    besoin.append((besoin[-1] - 2.5 * UMAX + 1.3) / 0.9)
S["besoin"] = arrondi(besoin, 2)
# Le même problème vu d’avance en entier, avec un pas plus court (passage exact), puis avec d’autres fuites et d’autres radiateurs (pas d’une heure, Euler).
def d_avance(prix_soir, froid, pas=1, g=0.04, umax=UMAX, duree=6, exact=False):
    """pas : fractions d’heure. Rend le début de l’avance (heure), l’air à 18 h, le plus grand manque sous 19 °C et la facture."""
    t = 6 + np.arange(24 * pas + 3 * pas) / pas  # trois heures de plus, pour les froids longs
    a = np.exp(-g / 0.4 / pas) if exact else 1 - g / 0.4 / pas
    p = np.where((t > 18 - 1e-9) & (t < 24 - 1e-9), prix_soir, 10.0)
    d = np.where((t > 18 - 1e-9) & (t < 18 + duree - 1e-9), froid, 5.0)
    u, T = plan(np.array([19.0]), d[:, None], p, 19.0, 21.0, a, (1 - a) / g, umax)
    tot = [v for v, w in zip(t, u[:, 0]) if v < 18 - 1e-9 and w > g * 14 + 1e-6]
    return {"debut": arrondi(tot[0], 2) if tot else None, "a18h": arrondi(T[12 * pas, 0], 2), "manque": arrondi(max(0, 19 - T.min()), 2), "cout": arrondi((p @ u[:, 0])[()] / pas - 10 * 14 * g * 3, 2)}


S["pas"] = {f"{60 // pas} min": {f"{p}, {f}": d_avance(p, f, pas, exact=True) for p, f in ((10, -5), (11, -5), (20, -5), (10, -13))} for pas in (1, 2, 12)}
# Sans pas du tout : à fond, l’air va vers dehors + 30 °C, avec 10 h de constante de temps.
faut = 17 + 2 * np.exp(0.6)
S["continu"] = {"faut_18h": arrondi(faut, 2), "minutes_froid": arrondi(600 * np.log(16 / (35 - faut)), 0), "minutes_21": arrondi(600 * np.log(16 / 14), 0), "duree_max": arrondi(10 * np.log(2), 2)}
for nom, g, umax in (("38 W/K", 0.038, 1.2), ("1250 W", 0.04, 1.25)):
    tau, haut = 0.4 / g, umax / g
    vise = haut - 13 + (32 - haut) * np.exp(6 / tau)
    S["continu"]["minutes " + nom] = arrondi(60 * tau * np.log((haut - 14) / (haut + 5 - vise)), 0)
S["marges"] = {nom: {"froid": d_avance(10, -13, **k), "doux": d_avance(10, -5, **k)} for nom, k in {"38 W/K": {"g": 0.038}, "40 W/K": {}, "42 W/K": {"g": 0.042}, "1150 W": {"umax": 1.15}, "1250 W": {"umax": 1.25}, "1300 W": {"umax": 1.3}, "7 h": {"duree": 7}}.items()}
S["prevision_fausse"] = {"ratee": jour(12, 10, -13, lambda h: 5.0), "fausse_alerte": jour(12, 10, 5, lambda h: soir(h, -13.0, 5.0)), "doux": jour(12, 10, 5)}
g = np.random.default_rng(7)
ecart = 0.0
for _ in range(60):
    N = int(g.integers(1, 13))
    p, d, x = g.choice([10.0, 11.0, 20.0, 40.0], N), g.uniform(-16, 8, N), g.uniform(18.5, 21)
    u, T = plan(np.array([x]), d[:, None], p, 19.0, 21.0, 0.9, 2.5)
    ecart = max(ecart, abs(p @ u[:, 0] + 1000 * np.maximum(0, 19 - T[1:, 0]).sum() - direct(x, d, p, 19.0, 21.0, 0.9, 2.5)))
S["controle_plan"] = bool(ecart < 1e-5)

# --- Duel. Règles écrites avant les calculs du bilan :
# électricité à 10 centimes par kWh, 40 de 18 h à minuit ; lectures toutes les 5 min, erreur 0,2 °C ; retard 15 min ; radiateur de 0 à 1,2 kW ;
# tous lisent l’air, la température dehors et le tarif ; « prévision » : la météo à venir en plus ;
# note = facture + 50 centimes par °C et par heure hors de 19 à 21 °C ; la chaleur gardée à la fin est rendue à 10 centimes par kWh ;
# 24 réglages essayés par méthode, dans la pièce A, sur deux journées d’essai (froid ordinaire, grand froid ; 8 tirages, graine 1) : la plus petite somme des notes ;
# bilan : trois autres jours, douze débuts du froid, 40 tirages, graine 2026.
def dehors(jours, debuts, duree, baisse, plateau=None):
    t = np.arange((jours + 1) * 288)[:, None] * H
    f = np.clip((t - np.asarray(debuts, float)) / duree, 0, 1)
    if plateau is not None:
        f = f - np.clip((t - np.asarray(debuts, float) - plateau) / duree, 0, 1)
    return 5 + 3 * np.cos(2 * np.pi * (t - 15) / 24) - baisse * f


def tarif(t):
    return np.where((t % 24) >= 18 - 1e-9, 40.0, 10.0)


def observateur(n):
    """Modèle de la pièce plus un décalage inconnu de dehors ; gain du filtre de Kalman permanent."""
    F, b, g = piece(n)
    A, C = np.block([[F, g[:, None]], [np.zeros((1, n)), np.eye(1)]]), np.r_[1.0, np.zeros(n)]
    P = solve_discrete_are(A.T, C[:, None], np.diag([1e-3] + [1e-5] * (n - 1) + [3e-3]), [[0.04]])
    return P @ C / (C @ P @ C + 0.04)


def boucle(n, meteo, bruit, m, methode="pi", hausse=0, haut=21.0, avis=0, horizon=0, modele=None, prevue=None):
    """m : marge au-dessus de 19 °C. PI : 130 W/°C et 60 W/(°C·h), puissance calculée d’après dehors ; hausse : heures avant 18 h où la consigne passe à « haut » ;
    avis : heures de prévision où l’on cherche moins de −10 °C. Prédictive : plan par demi-heures, refait toutes les 30 min.
    Une colonne de météo peut avoir son propre réglage (m, hausse, haut, avis)."""
    M, R, Nt = meteo.shape[1], len(bruit), bruit.shape[1]
    m, hausse, haut, avis = [np.repeat(np.broadcast_to(np.asarray(q, float), (M,)), R) for q in (m, hausse, haut, avis)]
    vraie, W = np.repeat(meteo, R, axis=1), np.tile(bruit.T, (1, M))
    vue = None if prevue is None else np.repeat(prevue, R, axis=1)
    froid = np.zeros((Nt, M * R), bool)  # grand froid prévu dans les « avis » heures
    for q in range(0, int(12 * avis.max()) + 1, 6) if avis.max() > 0 else ():
        froid |= (vue[q : q + Nt] < -10) & (q <= 12 * avis)
    F, b, g = piece(n)
    x, I, file, facture = np.full((n, M * R), 20.0), np.zeros(M * R), [np.full(M * R, 0.6)] * 3, np.zeros(M * R)
    air = np.empty((Nt, M * R))
    if methode == "mpc":
        k = modele or n
        L, (Fm, bm, gm), (Fd, bd, gd), Nb = observateur(k), piece(k), piece(k, 0.5), 2 * horizon
        e = np.zeros((k + 1, M * R))
        e[:k] = 20.0
        if k == 2:
            G = np.array([[(np.linalg.matrix_power(Fd, i - j) @ bd)[0] if j <= i else 0.0 for j in range(Nb)] for i in range(Nb)])
            Au = np.block([[-G, -np.eye(Nb)], [G, -np.eye(Nb)]])
    u = file[-1]
    for i in range(Nt):
        t, y, o = i * H, x[0] + W[i], vraie[i]
        futur = (lambda j: o) if vue is None else (lambda j: vue[i + j])
        if methode == "pi":
            reste = (18 - t % 24) % 24
            c = np.where((reste > 1e-9) & (reste <= hausse + 1e-9), haut, 19.0 + m)
            c = np.where(froid[i] & (o > -10), 21.0 - m, c)
            v = 0.04 * (c - o) + 0.13 * (c - y) + I
            u = np.clip(v, 0, UMAX)
            I = I + np.where((v > UMAX) & (c > y) | (v < 0) & (c < y), 0, 0.06 * (c - y) * H)
        else:
            e = e + L[:, None] * (y - e[0])
            if (i + 3) % 6 == 0:
                z = e[:k]
                for q in file[-3:]:
                    z = Fm @ z + bm[:, None] * q + gm[:, None] * (o + e[k])
                D = np.array([futur(6 * j + 6) for j in range(Nb)]) + e[k]
                p = tarif(t + 0.25 + 0.5 * np.arange(Nb))
                if k == 1:
                    u = plan(z[0], D, p, 19.0 + m, np.maximum(21.0 - m, z[0]), Fd[0, 0], bd[0])[0][0]
                else:
                    f = []  # un seul programme linéaire, un bloc par situation
                    for d in D:
                        z = Fd @ z + gd[:, None] * d
                        f.append(z[0])
                    f = np.array(f)
                    droite = np.vstack([f - 19 - m, 21 - m - f]).T.ravel()
                    u = linprog(np.tile(np.r_[p / 2, np.full(Nb, 50.0)], M * R), np.kron(np.eye(M * R), Au), droite, bounds=([(0, UMAX)] * Nb + [(0, None)] * Nb) * (M * R)).x[:: 2 * Nb]
        file.append(u)
        r = file[-4]
        if methode == "mpc":
            e = np.vstack([Fm @ e[:k] + bm[:, None] * r + gm[:, None] * (o + e[k]), e[k:]])
        air[i] = x[0]
        facture = facture + r * H * tarif(t)
        x = F @ x + b[:, None] * r + g[:, None] * o
    garde = np.array([0.4]) if n == 1 else np.array([0.1, 1.34]) / 3.6
    facture = facture - 10 * (garde @ (x - 19))
    hors = H * np.maximum(0, abs(air - 20) - 1).sum(axis=0)
    return {"note": facture + 50 * hors, "facture": facture, "degres_heures": hors, "hors": 100 * (abs(air - 20) > 1).mean(axis=0), "min": air.min(axis=0)}


ESSAIS = (dehors(2, [12], 6, 6), dehors(2, [20], 1, 14, 5))
DEBUTS = np.arange(24, 48, 2)
ORDINAIRE, GRAND = dehors(3, DEBUTS, 12, 8), dehors(3, DEBUTS, 1, 15, 6)
be = 0.2 * np.random.default_rng(1).standard_normal((8, 576))
bj = 0.2 * np.random.default_rng(2026).standard_normal((40, 864))
huit = [j / 20 for j in range(2, 10)]
LISTES = {
    "pi": [dict(m=j / 20) for j in range(1, 25)],
    "regle": [dict(m=m, hausse=q, haut=c) for m in (0.2, 0.3, 0.4) for q in (2, 3, 4, 6) for c in (20.5, 21.0)],
    "mpc": [dict(methode="mpc", m=m, horizon=N) for N in (1, 3, 8) for m in huit],
    "regle_prevision": [dict(m=m, hausse=q, haut=c, avis=v) for m in (0.2, 0.3, 0.4) for q in (3, 4) for c in (20.5, 21.0) for v in (4, 8)],
    "mpc_prevision": [dict(methode="mpc", m=m, horizon=N) for N in (1, 3, 8) for m in huit],
}


def avec(nom, meteo):
    return {"prevue": meteo} if "prevision" in nom else {}


def juger(r):
    h = r["hors"].reshape(12, -1).mean(axis=1)
    return {"note": arrondi(r["note"].mean(), 0), "facture": arrondi(r["facture"].mean(), 0), "facture_debuts": arrondi([v(r["facture"].reshape(12, -1).mean(axis=1)) for v in (np.min, np.max)], 0), "degres_heures": arrondi(r["degres_heures"].mean(), 2), "hors": arrondi(h.mean(), 1), "hors_haut": arrondi(h.max(), 1), "min": arrondi(r["min"].min(), 1)}


def moyenne(r, prix=50):
    return r["facture"] + prix * r["degres_heures"]


S["duel"], choix, par_debut, essais, S["confort_200"] = {}, {}, {}, {}, {}
for nom, liste in LISTES.items():
    notes = {50: np.zeros(24), 200: np.zeros(24)}
    for lot in [range(24)] if "mpc" not in nom else [range(0, 8), range(8, 16), range(16, 24)]:  # un horizon à la fois
        s = {k: [liste[j][k] for j in lot] if k not in ("methode", "horizon") else liste[lot[0]][k] for k in liste[lot[0]]}
        for q in ESSAIS:
            q = np.repeat(q, len(lot), axis=1)
            r = boucle(1, q, be, **s, **avec(nom, q))
            for prix in notes:
                notes[prix][lot] += moyenne(r, prix).reshape(len(lot), -1).mean(axis=1)
    essais[nom] = notes[50]
    choix[nom] = s = liste[int(np.argmin(np.round(notes[50], 2)))]  # à égalité, le premier de la liste : l’horizon le plus court
    S["duel"][nom] = {"reglage": {k: v for k, v in s.items() if k != "methode"}}
    for jours, q in (("ordinaire", ORDINAIRE), ("grand", GRAND)):
        bilan = boucle(1, q, bj, **s, **avec(nom, q))
        S["duel"][nom][jours] = juger(bilan)
        par_debut[nom, jours] = bilan["note"].reshape(12, -1).mean(axis=1)
    # Confort quatre fois plus cher : réglages rechoisis, grand froid (bilan encore en mémoire).
    autre = liste[int(np.argmin(np.round(notes[200], 2)))]
    S["confort_200"][nom] = arrondi(moyenne(bilan if autre == s else boucle(1, GRAND, bj, **autre, **avec(nom, GRAND)), 200).mean(), 0)
# Horizon de 3 h ou de 8 h : meilleure note des jours de réglage, puis grand froid avec la même marge.
S["horizon_8"] = {nom: {"essai": arrondi([essais[nom][lot].min() for lot in (slice(8, 16), slice(16, 24))], 2), "grand": arrondi(boucle(1, GRAND, bj, **choix[nom] | {"horizon": 8}, **avec(nom, GRAND))["note"].mean(), 0)} for nom in ("mpc", "mpc_prevision")}
# Gain moyen, puis plus petit et plus grand selon l’heure du froid ; mêmes météos et mêmes erreurs de lecture pour tous.
S["gains"] = {jours: {f"{x} > {y}": arrondi([f(par_debut[x, jours] - par_debut[y, jours]) for f in (np.mean, np.min, np.max)], 0) for x, y in (("pi", "regle"), ("regle", "mpc"), ("regle", "regle_prevision"), ("mpc", "mpc_prevision"), ("regle_prevision", "mpc_prevision"))} for jours in ("ordinaire", "grand")}
S["duel_faux"] = {}
for nom in ("regle_prevision", "mpc_prevision"):
    S["duel_faux"][nom] = {f"{d:+d} h": juger(boucle(1, GRAND, bj, **choix[nom], prevue=dehors(3, DEBUTS + d, 1, 15, 6))) for d in (-3, 3)}
# La pièce B, air et mur, avec les réglages choisis dans A.
S["piece_B"] = {
    "pi": juger(boucle(2, ORDINAIRE, bj, **choix["pi"])),
    "regle": juger(boucle(2, ORDINAIRE, bj, **choix["regle"])),
    "mpc_modele_A": juger(boucle(2, ORDINAIRE, bj, **choix["mpc"], modele=1)),
    "mpc_modele_B": juger(boucle(2, ORDINAIRE, bj[:1], **choix["mpc"] | {"horizon": 3})),
}
S["meteo"] = {"ordinaire": arrondi([ORDINAIRE[:864].min(), ORDINAIRE[:864].max()], 1), "grand": arrondi(GRAND[:864].min(), 1)}
if __name__ == "__main__":
    print(json.dumps(S, ensure_ascii=False))
