"""Leçon « Localiser un robot par fusion de capteurs » : valeurs de référence, en JSON.
Écrit à part des programmes de la leçon : ici, tous les trajets avancent ensemble. État : x, y (m), cap (rad), biais du gyroscope (rad/s).
Sauf mention contraire, un pourcentage compte des instants (60 par trajet) ; les erreurs sont des distances en mètres."""
import json
import math
import pathlib
import sys

import numpy as np

DEG = math.pi / 180
B = np.array([[0, 0], [12, 0], [12, 8], [0, 8]], float)
VOIE, T = 0.5, 60
SD, SA, SG, SB, QB, SR = 0.2, 3 * DEG, 0.3 * DEG, 0.5 * DEG, 0.02 * DEG, 0.015
PORTE, VEILLE, R2 = 13.8, 8 * DEG, np.array([SD**2, SA**2])
TOUR = np.repeat([0, 1, 0, 1, 0, 1, 0, 1, 0], np.round(np.array([3, 1.57, 3, 1.57, 6, 1.57, 3, 1.57, 3]) / 0.05).astype(int))
r = lambda v, d=2: round(float(v) + 1e-9, d) + 0.0  # 1e-9 : un compte exact (83,15) s’arrondit partout du même côté
rs = lambda t, d=2: [r(v, d) for v in np.ravel(t)]
plie = lambda a: np.arctan2(np.sin(a), np.cos(a))
sortie = {}


# ——— Vérité et relevés. Le glissement, la balise poussée et l’usure ne sont pas dans les équations des filtres. ———
def monde(M, graine, glisse=(0.0, 0.0), pousse=0.0, vues=4, carte=0.0):
    """glisse : m ajoutés par seconde aux roues gauche et droite, de 15 à 18 s ; pousse : balise 3, en x, dès 45 s ;
    vues : balises visibles de 25 à 40 s ; carte : toutes les balises décalées en x."""
    rng = np.random.default_rng([graine, 6])
    x = np.array([6, 1.5, 0]) + rng.normal(size=(M, 3)) * [0.2, 0.2, 5 * DEG]
    biais, usure = SB * rng.normal(size=M), 0.01 * rng.normal(size=(M, 2))
    X, W, G, Z, vus = [x], [], [], [], np.ones((T, 4), bool)
    vus[25:40, vues:] = False
    for k in range(T):
        ds, dc, tot = 0.05 * (1 + 0.05 * rng.normal(size=M)), 0.001 * rng.normal(size=M), 0
        for j in range(10):
            v = 0.05 * TOUR[(10 * k + j) % len(TOUR)] + dc
            t = x[:, 2] + v / 2
            x, tot = x + np.stack([ds * np.cos(t), ds * np.sin(t), v], 1), tot + v
        w = np.stack([10 * ds - VOIE / 2 * tot, 10 * ds + VOIE / 2 * tot], 1) * (1 + usure) + 0.01 * rng.normal(size=(M, 2))
        b = B + [carte, 0]
        if 15 <= k < 18:
            w = w + np.array(glisse)
        if k >= 45:
            b[2, 0] -= pousse
        e = b - x[:, None, :2]
        X.append(x), W.append(w), G.append(tot + biais + SG * rng.normal(size=M))
        Z.append(np.stack([np.hypot(e[..., 0], e[..., 1]) + SD * rng.normal(size=(M, 4)), plie(np.arctan2(e[..., 1], e[..., 0]) - x[:, 2:3] + SA * rng.normal(size=(M, 4)))], 2))
    return np.array(X)[1:], (np.array(W), np.array(G), np.array(Z), vus)


def ecarts(x, z, simple=False):
    e = B - x[:, None, :2]
    d = np.hypot(e[..., 0], e[..., 1])
    a = z[..., 1] - (np.arctan2(e[..., 1], e[..., 0]) - x[:, 2:3])
    return e, d, np.stack([z[..., 0] - d, a if simple else plie(a)], 2)


def pentes(e, d, n):
    H = np.zeros((*d.shape, 2, n))
    H[..., 0, 0], H[..., 0, 1] = -e[..., 0] / d, -e[..., 1] / d
    H[..., 1, 0], H[..., 1, 1], H[..., 1, 2] = e[..., 1] / d**2, -e[..., 0] / d**2, -1
    return H


def ekf(releves, porte=None, veille=None, biais=True, sr=SR, simple=False, x0=(6, 1.5, 0, 0), scap=5 * DEG):
    W, G, Z, vus = releves
    M, I = G.shape[1], np.eye(4)
    x, P = np.broadcast_to(np.array(x0, float), (M, 4)).copy(), np.tile(np.diag([0.04, 0.04, scap**2, (SB * biais) ** 2]), (M, 1, 1))
    o = {q: [] for q in ("x", "P", "nis", "ddl", "refus", "alerte")}
    for w, g, z, vu in zip(W, G, Z, vus):
        s, v = w.mean(1), g - x[:, 3]
        alerte = np.abs((w[:, 1] - w[:, 0]) / VOIE - v) > (veille or np.inf)
        c, q = np.cos(x[:, 2] + v / 2), np.sin(x[:, 2] + v / 2)
        F, L = np.tile(I, (M, 1, 1)), np.zeros((M, 4, 3))
        F[:, 0, 2], F[:, 1, 2], F[:, 2, 3] = -s * q, s * c, -1
        F[:, 0, 3], F[:, 1, 3] = s * q / 2, -s * c / 2
        L[:, 0, 0], L[:, 1, 0], L[:, 0, 1], L[:, 1, 1], L[:, 2, 1], L[:, 3, 2] = c, q, -s * q / 2, s * c / 2, 1, 1
        L = L * np.stack([np.where(alerte, 0.3, sr), np.full(M, SG), np.full(M, QB * biais)], 1)[:, None]
        x = x + np.stack([s * c, s * q, v, 0 * s], 1)
        P = F @ P @ F.transpose(0, 2, 1) + L @ L.transpose(0, 2, 1)
        e, d, nu = ecarts(x, z, simple)
        H = pentes(e, d, 4)
        ok = np.tile(vu, (M, 1))
        if porte:
            S = (H.reshape(M, 8, 4) @ P).reshape(M, 4, 2, 4) @ H.transpose(0, 1, 3, 2)
            s1, s2, s12 = S[..., 0, 0] + R2[0], S[..., 1, 1] + R2[1], S[..., 0, 1]
            ok &= (s2 * nu[..., 0] ** 2 - 2 * s12 * nu[..., 0] * nu[..., 1] + s1 * nu[..., 1] ** 2) / (s1 * s2 - s12**2) < porte
        # Même correction que dans la leçon, écrite autrement : P = (I + P⁻ A)⁻¹ P⁻, avec A = Hᵀ R⁻¹ H ; x = x⁻ + P Hᵀ R⁻¹ ν.
        poids = (ok[..., None] / R2).reshape(M, 8)
        H, nu = H.reshape(M, 8, 4), nu.reshape(M, 8)
        Hp = H.transpose(0, 2, 1) * poids[:, None]
        P = np.linalg.solve(I + P @ (Hp @ H), P)
        P = (P + P.transpose(0, 2, 1)) / 2
        a = (Hp @ nu[..., None])[..., 0]
        pas = (P @ a[..., None])[..., 0]
        for nom, val in zip(("nis", "ddl", "refus", "alerte"), ((poids * nu**2).sum(1) - (a * pas).sum(1), 2 * ok.sum(1), vu & ~ok, alerte)):
            o[nom].append(val)
        x = x + pas
        o["x"].append(x), o["P"].append(P)
    return {q: np.array(v) for q, v in o.items()}


def nuage(releves, N, rng, porte=PORTE, veille=VEILLE):
    """Filtre particulaire : même départ, mêmes bruits, même porte et même veille que l’EKF complet."""
    W, G, Z, vus = releves
    M = G.shape[1]
    x, y, c, b = (m + s * rng.standard_normal((M, N)) for m, s in ((6, 0.2), (1.5, 0.2), (0, 5 * DEG), (0, SB)))
    w, X, P = np.full((M, N), 1 / N), [], []
    for f, g, z, vu in zip(W, G, Z, vus):
        alerte = np.abs((f[:, 1] - f[:, 0]) / VOIE - g + (w * b).sum(1)) > veille
        s = f.mean(1)[:, None] + np.where(alerte, 0.3, SR)[:, None] * rng.standard_normal((M, N))
        v = g[:, None] - b + SG * rng.standard_normal((M, N))
        x, y, c, b = x + s * np.cos(c + v / 2), y + s * np.sin(c + v / 2), c + v, b + QB * rng.standard_normal((M, N))
        lw = np.log(w + 1e-300)
        for j in np.flatnonzero(vu):
            ex, ey = B[j, 0] - x, B[j, 1] - y
            n1, n2 = z[:, j, :1] - np.sqrt(ex * ex + ey * ey), z[:, j, 1:] - np.arctan2(ey, ex) + c
            n2 -= 2 * math.pi * np.rint(n2 / (2 * math.pi))  # plié, en plus rapide
            w1, w2 = w * n1, w * n2
            m1, m2 = w1.sum(1), w2.sum(1)
            s1, s2, s12 = (w1 * n1).sum(1) - m1**2 + R2[0], (w2 * n2).sum(1) - m2**2 + R2[1], (w1 * n2).sum(1) - m1 * m2
            ok = (s2 * m1**2 - 2 * s12 * m1 * m2 + s1 * m2**2) / (s1 * s2 - s12**2) < porte
            lw -= 0.5 * (n1**2 / R2[0] + n2**2 / R2[1]) * ok[:, None]
        w = np.exp(lw - lw.max(1, keepdims=True))
        w /= w.sum(1, keepdims=True)
        m = np.stack([(w * q).sum(1) for q in (x, y, c, b)], 1)
        dx, dy = x - m[:, :1], y - m[:, 1:2]
        X.append(m), P.append(np.stack([(w * dx * dx).sum(1), (w * dx * dy).sum(1), (w * dx * dy).sum(1), (w * dy * dy).sum(1)], 1).reshape(M, 2, 2))
        u = rng.random(M)
        for i in np.flatnonzero(1 / (w**2).sum(1) < N / 2):
            j = np.minimum(np.searchsorted(np.cumsum(w[i]), (u[i] + np.arange(N)) / N), N - 1)
            x[i], y[i], c[i], b[i], w[i] = x[i, j], y[i, j], c[i, j], b[i, j], 1 / N
    return {"x": np.array(X), "P": np.array(P)}


def par_lots(releves, N, rng, lot=10):
    """Dix tournées à la fois : les tableaux tiennent dans la mémoire rapide, et le résultat est le même modèle."""
    W, G, Z, vus = releves
    q = [nuage((W[:, i:i + lot], G[:, i:i + lot], Z[:, i:i + lot], vus), N, rng) for i in range(0, G.shape[1], lot)]
    return {c: np.concatenate([v[c] for v in q], 1) for c in ("x", "P")}


def avancer(x, w, v):
    s = w.mean(1)
    return x + np.stack([s * np.cos(x[:, 2] + v / 2), s * np.sin(x[:, 2] + v / 2), v], 1)


def moindres_carres(z, ok, x, tours=5):
    """ok : balises gardées, tournée par tournée, au moins une. Une seule donne deux nombres pour trois inconnues :
    on prend alors la plus petite correction (mètres et radians comptés pareil) qui explique le relevé, Hᵀ (H Hᵀ)⁻¹ n."""
    p, seule = (ok[..., None] / np.array([SD, SA]))[..., None], ok.sum(1) == 1
    i, b = np.flatnonzero(seule), ok[seule].argmax(1)
    for _ in range(tours):
        e, d, nu = ecarts(x, z)
        H, n, pas = pentes(e, d, 3) * p, nu[..., None] * p, np.zeros((len(x), 3))
        h, A, v = H[i, b], H[~seule].reshape(-1, 8, 3), n[~seule].reshape(-1, 8, 1)
        pas[i] = (h.transpose(0, 2, 1) @ np.linalg.solve(h @ h.transpose(0, 2, 1), n[i, b]))[..., 0]
        pas[~seule] = np.linalg.solve(A.transpose(0, 2, 1) @ A, A.transpose(0, 2, 1) @ v)[..., 0]
        x = x + pas
    return x


def simple(releves, mode, gain=0.0, tri=np.inf, assez=1):
    """roues ; gyro ; balises : moindres carrés à chaque relevé, s’il y en a deux, sinon dernière réponse ; mele : roues et gyroscope, tirés de `gain` vers les balises.
    tri : une balise lue à plus de `tri` mètres de la distance attendue, ou à plus de 15° par mètre de `tri`, est laissée de côté.
    assez : nombre de balises qu’il faut au mélange."""
    W, G, Z, vus = releves
    x, o = np.tile([6, 1.5, 0.0], (G.shape[1], 1)), []
    for w, g, z, vu in zip(W, G, Z, vus):
        if mode != "balises":
            x = avancer(x, w, (w[:, 1] - w[:, 0]) / VOIE if mode == "roues" else g)
        if mode in ("balises", "mele"):
            nu = np.abs(ecarts(x, z)[2])
            ok = vu & (nu[..., 0] < tri) & (nu[..., 1] < tri * 15 * DEG)
            i = ok.sum(1) >= (2 if mode == "balises" else assez)
            if i.any():
                e = moindres_carres(z[i], ok[i], x[i], 3 if mode == "mele" else 8) - x[i]
                e[:, 2] = plie(e[:, 2])
                x = x.copy()
                x[i] += (gain if mode == "mele" else 1) * e
        o.append(x)
    return {"x": np.array(o)}


def bilan(X, f, a=0, b=T):
    e = (f["x"][..., :2] - X[..., :2])[a:b]
    d = np.hypot(e[..., 0], e[..., 1])
    par = 100 * (d < 0.3).mean(0)
    t = {"sous30": r(par.mean(), 1), "incert": r(1.96 * par.std() / len(par) ** 0.5, 1), "p95": r(np.percentile(d, 95)), "rms": r(np.sqrt((d**2).mean())), "pire": r(d.max(), 1), "fin_loin": r(100 * (d[-1] > 1).mean(), 1)}
    if "P" in f:
        q = (e * np.linalg.solve(f["P"][a:b, :, :2, :2], e[..., None])[..., 0]).sum(2)
        t |= {"ellipse": r(100 * (q < 5.99).mean(), 0), "nees": r(q.mean() / 2)}
    if "nis" in f and f["ddl"][a:b].any():
        t |= {"nis": r(f["nis"][a:b].sum() / f["ddl"][a:b].sum()), "refus": r(100 * f["refus"][a:b].mean(), 1)}
    return t


ROUTE = {"glisse": (0.0, 0.3), "pousse": 1.5, "vues": 1}
COMPLET = {"porte": PORTE, "veille": VEILLE}

# ——— Part et tri du mélange, essayés sur 200 autres tournées avec incidents, au critère du cahier des charges, en connaissant la vérité : un avantage pour lui ———
PART, TRI = 0.3, 0.7
X, D = monde(200, 2025, **ROUTE)
essai = lambda g, t: bilan(X, simple(D, "mele", g, t))["sous30"]
milieu = essai(PART, TRI)
sortie["melange"] = {"part": PART, "tri": TRI, "parts": {"0.2": essai(0.2, TRI), "0.3": milieu, "0.4": essai(0.4, TRI), "0.5": essai(0.5, TRI)}, "tris": {"0.6": essai(PART, 0.6), "0.7": milieu, "0.8": essai(PART, 0.8)}}


def dans_ellipse(X, f):
    e = f["x"][..., :2] - X[..., :2]
    return (e * np.linalg.solve(f["P"][..., :2, :2], e[..., None])[..., 0]).sum(-1) < 5.991


def de_cote(X, f):
    """Même critère, en ne comptant que l’erreur perpendiculaire au vrai cap."""
    e = f["x"][..., :2] - X[..., :2]
    par = 100 * (np.abs(np.cos(X[..., 2]) * e[..., 1] - np.sin(X[..., 2]) * e[..., 0]) < 0.3).mean(0)
    return {"sous30": r(par.mean(), 1), "incert": r(1.96 * par.std() / len(par) ** 0.5, 1)}


# ——— Duel : 200 tournées, mêmes relevés pour tous ———
# Le nuage sur les 200 tournées demande plusieurs secondes : son bilan est recopié ici, et `--complet` le recalcule et s’arrête s’il diffère.
# Le script court refait les 20 premières tournées, avec les mêmes tirages.
NUAGE_200 = {"sous30": 99.5, "incert": 0.7, "p95": 0.15, "rms": 0.11, "pire": 1.8, "fin_loin": 0.5, "ellipse": 86, "nees": 2.71}
sortie["duel"] = {}
for nom, cas in (("calme", {}), ("tour", ROUTE)):
    X, D = monde(200, 2026, **cas)
    f = {q: simple(D, q) for q in ("roues", "gyro", "balises")} | {"mele": simple(D, "mele", PART), "trie": simple(D, "mele", PART, TRI), "ekf": ekf(D), "complet": ekf(D, **COMPLET)}
    if nom == "tour":
        q = par_lots((*(v[:, :20] for v in D[:3]), D[3]), 1000, np.random.default_rng(2027))
        sortie["nuage_20"] = bilan(X[:, :20], q)
        sortie["trie_deux_balises"] = bilan(X, simple(D, "mele", PART, TRI, 2))
        d200 = np.hypot(*(f["complet"]["x"][-1, :, :2] - X[-1, :, :2]).T)
        sortie["de_cote"] = {q: de_cote(X, f[q]) for q in ("ekf", "complet")}
        # Incident que personne n’a prévu : le biais du gyroscope saute de 2° par seconde, dès 21 s.
        G = D[1].copy()
        G[20:] += 2 * DEG
        D = (D[0], G, *D[2:])
        sortie["gyro_deregle"] = {"ekf": bilan(X, ekf(D)), "complet": bilan(X, ekf(D, **COMPLET)), "trie": bilan(X, simple(D, "mele", PART, TRI))}
    sortie["duel"][nom] = {q: bilan(X, v) for q, v in f.items()}
    if nom == "tour":
        sortie["duel"][nom]["nuage"] = NUAGE_200
    sortie["duel"][nom]["cap_gyro"] = r(np.sqrt((plie(f["gyro"]["x"][-1, :, 2] - X[-1, :, 2]) ** 2).mean()) / DEG, 0)
    sortie["duel"][nom]["cap_roues"] = r(np.sqrt((plie(f["roues"]["x"][-1, :, 2] - X[-1, :, 2]) ** 2).mean()) / DEG, 0)

# ——— Séries de 1 000 autres tournées, pour les nombres qu’un lot de 200 fait trop bouger ———
X, D = monde(1000, 2050, **ROUTE)
f = ekf(D, **COMPLET)
d = np.hypot(*(f["x"][-1, :, :2] - X[-1, :, :2]).T)
q = dans_ellipse(X, f)
sortie["mille"] = {"ekf": bilan(X, ekf(D)), "a_60_s": bilan(X, f, 59), "p95_par_lot": rs([np.percentile(v, 95) for v in (d200, *d.reshape(5, 200))]), "avant": bilan(X, f, 0, 45), "apres": bilan(X, f, 45),
                   "ellipse": {"46-54": r(100 * q[45:54].mean(), 0), "58-60": r(100 * q[57:].mean(), 0)}, "refus3": {"46": r(100 * f["refus"][45, :, 2].mean(), 0), "56": r(100 * f["refus"][55, :, 2].mean(), 0)}}
X, D = monde(1000, 2051)
f = ekf(D, **COMPLET)
q = dans_ellipse(X, f)
sortie["mille_calme"] = {"a_60_s": bilan(X, f, 59), "toutes": r(100 * q.mean(), 0), "58-60": r(100 * q[57:].mean(), 0), "45_ou_moins": r(100 * (q.sum(0) <= 45).mean(), 1)}

# ——— Une cause à la fois, 200 tournées ———
M = 200
X, D = monde(M, 2028)
f = ekf(D, **COMPLET)
sortie["calme"] = {"complet": bilan(X, f), "ekf": bilan(X, ekf(D)), "sr8": bilan(X, ekf(D, sr=0.008)), "sans_biais": bilan(X, ekf(D, biais=False)),
                   "angle_simple": bilan(X, ekf(D, simple=True)), "angle_simple_porte": bilan(X, ekf(D, simple=True, **COMPLET))}
sortie["sortie_de_virage"] = r(np.hypot(*(f["x"][:, :, :2] - X[:, :, :2]).mean(1).T).max(), 3)  # m : le filtre croit la rotation régulière pendant la seconde
sortie["biais"] = {"depart": 0.5, "fin": r(np.sqrt(f["P"][-1, :, 3, 3].mean()) / DEG), "alertes": int(f["alerte"].sum())}
q = np.linalg.solve(np.linalg.cholesky(f["P"][-1, :60, :2, :2]), (f["x"][-1, :60, :2] - X[-1, :60, :2])[..., None])[..., 0]
sortie["soixante_tournees"] = {"normalisees": [rs(v) for v in q], "dedans": int(((q**2).sum(1) < 5.991).sum())}
# Départ au cap inconnu, écart type annoncé 60° : au bout, part des trajets à plus de 1 m, sans porte puis avec.
x0 = np.zeros((M, 4)) + [6, 1.5, 0, 0]
x0[:, 2] = np.random.default_rng(2029).uniform(-math.pi, math.pi, M)
sortie["cap_inconnu"] = [bilan(X, ekf(D, q, x0=x0, scap=60 * DEG))["fin_loin"] for q in (None, PORTE)]
for nom, g in (("une_roue", (0.0, 0.3)), ("deux_roues", (0.15, 0.15))):
    X, D = monde(M, 2030, glisse=g)
    sortie[nom] = {q: bilan(X, ekf(D, **o), 15, 25) for q, o in (("ekf", {}), ("complet", COMPLET))}
sortie["pousse"] = []
for q in (0.5, 1.0, 1.5, 2.0, 3.0):
    X, D = monde(M, 2031, pousse=q)
    f = ekf(D, **COMPLET)
    sortie["pousse"].append({"m": q, "sans": bilan(X, ekf(D), 45), "avec": bilan(X, f, 45), "refus3": r(100 * f["refus"][45:, :, 2].mean(), 0)})
sortie["masque"] = {}
for v in (1, 0):
    X, D = monde(M, 2032, vues=v)
    sortie["masque"][str(v)] = {"complet": bilan(X, ekf(D, **COMPLET), 25, 40)}
    if v == 0:
        sortie["piege"] = {nom: bilan(X, ekf(D, **o), 40) for nom, o in (("biais_porte", COMPLET), ("sans_biais", {"biais": False}), ("sans_biais_porte", {"biais": False, **COMPLET}))}
X, D = monde(M, 2033, carte=0.5)
sortie["carte"] = bilan(X, ekf(D, **COMPLET))

# ——— Observabilité : relevés successifs d’un même trajet, sans bruit ; rang pour les 4 nombres de l’état ———
def rang(vues, n=8):
    x, Phi, lignes = np.array([6, 1.5, 0.3]), np.eye(4), []
    for k in range(n):
        e = B - x[:2]
        lignes.append((pentes(e, np.hypot(e[:, 0], e[:, 1]), 4)[:vues] / np.array([[SD], [SA]])).reshape(-1, 4) @ Phi)
        s, v = 0.5, 0.5 * (k % 3 == 1)
        c, q = np.cos(x[2] + v / 2), np.sin(x[2] + v / 2)
        F = np.eye(4)
        F[0, 2:], F[1, 2:], F[2, 3] = [-s * q, s * q / 2], [s * c, -s * c / 2], -1
        x, Phi = x + [s * c, s * q, v], F @ Phi
    return int(np.linalg.matrix_rank(np.concatenate(lignes), tol=1e-6))


sortie["rang"] = {"une_lue_une_fois": rang(1, 1), "une": rang(1), "deux": rang(2)}

# ——— Contrôle : les programmes de la leçon, sur la tournée montrée, contre ce script ———
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "contenu/superieur/simulation/projet-localisation-robot/code"))
sys.dont_write_bytecode = True
import avis  # noqa: E402
import fusion  # noqa: E402
import nuage as prog  # noqa: E402
import tournee  # noqa: E402

X, *releves = tournee.tournee()
x, P, *_, ok, _ = fusion.ekf(*releves)
D = (releves[0][:, None], releves[1][:, None], releves[2][:, None], releves[3])
f = ekf(D, **COMPLET)
sortie["ecart_des_programmes"] = r(max(np.abs(x - f["x"][:, 0]).max(), np.abs(P - f["P"][:, 0]).max()), 6)
a, g = simple(D, "roues")["x"][:, 0], simple(D, "gyro")["x"][:, 0]
sortie["images"] = {"vrai": [rs(v[:2]) for v in X], "roues": [rs(v[:2]) for v in a], "gyro": [rs(v[:2]) for v in g], "ekf": [rs(v[:2]) for v in x], "nuage": rs(prog.filtre(*releves)[0][-1, :2]),
                    "balises": rs(avis.moindres_carres(releves[2][-1], releves[3][-1], g[-1])[:2]), "marge": rs(1.96 * np.sqrt(np.diag(P[-1]))[:2]), "ecart": r(np.hypot(*(x[-1] - np.r_[X[-1], 0])[:2])),
                    "refus3": int((releves[3] & ~ok)[:, 2].sum()), "biais": rs(x[[0, 9, 59], 3] / DEG),
                    "biais_vrai": r(np.random.default_rng(2026).normal(size=4)[3] * 0.5), "ellipse": [rs(P[k][:2, :2] * 1e4, 1) for k in (0, 24, 39, 59)]}

X, *releves = tournee.tournee(incidents=False)
x, P, *_ = fusion.ekf(*releves)
q = np.array([np.linalg.solve(np.linalg.cholesky(C[:2, :2]), e) for e, C in zip(x[:, :2] - X[:, :2], P)])
sortie["images"]["dedans_une_tournee"] = int(((q**2).sum(1) < 5.991).sum())


# ——— Le simulateur, refait en Python avec le même générateur (mulberry32, puis Box-Muller) ———
def uniformes(graine):
    s, M32 = graine, 0xFFFFFFFF
    while True:
        s = (s + 0x6D2B79F5) & M32
        t = ((s ^ (s >> 15)) * (1 | s)) & M32
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & M32)) & M32) ^ t
        yield ((t ^ (t >> 14)) & M32) / 4294967296


def simulateur(balise, interne, vues, graine=1):
    """balise : écart type de la distance, m (direction : 15° par mètre) ; interne : facteur sur les bruits des roues et du gyroscope."""
    u = uniformes(graine)
    n = lambda: math.sqrt(-2 * math.log(1 - next(u))) * math.cos(2 * math.pi * next(u))
    sr, sg, sb = 0.015 * interne, 0.3 * DEG * interne, 0.5 * DEG * interne
    x = np.array([6 + 0.2 * n(), 1.5 + 0.2 * n(), 5 * DEG * n()])
    biais, W, G, Z, X = sb * n(), [], [], [], []
    for k in range(T):
        ds, dc, tot = 0.05 * (1 + 0.05 * n()), 0.001 * n(), 0.0
        for j in range(10):
            v = 0.05 * TOUR[(10 * k + j) % len(TOUR)] + dc
            x = x + [ds * math.cos(x[2] + v / 2), ds * math.sin(x[2] + v / 2), v]
            tot += v
        s = 10 * ds + sr * n()
        W.append([s - VOIE / 2 * tot, s + VOIE / 2 * tot]), G.append(tot + biais + sg * n()), X.append(x)
        Z.append([[math.hypot(*(b - x[:2])) + balise * n(), plie(math.atan2(*(b - x[:2])[::-1]) - x[2] + 15 * DEG * balise * n())] for b in B])
    vus = np.ones((T, 4), bool)
    vus[25:40, vues:] = False
    garde = globals().copy()
    globals().update(SG=sg, SB=sb, R2=np.array([balise**2, (15 * DEG * balise) ** 2]))
    f = ekf((np.array(W)[:, None], np.array(G)[:, None], np.array(Z)[:, None], vus), sr=sr)
    globals().update({q: garde[q] for q in ("SG", "SB", "R2")})
    d = np.hypot(*(f["x"][:, 0, :2] - np.array(X)[:, :2]).T)
    return {"balise": balise, "interne": interne, "vues": vues, "graine": graine, "pire": r(d[25:40].max(), 3), "fin": r(d[-1], 3), "marge": r(1.96 * math.sqrt(np.linalg.eigvalsh(f["P"][39, 0, :2, :2])[1]), 3)}


sortie["simulateur"] = [simulateur(b, i, v) for b in (0.1, 0.2, 0.5) for i in (1, 4) for v in (4, 1, 0)]

if __name__ == "__main__":
    print(json.dumps(sortie))
    if "--complet" in sys.argv:
        dire = lambda *t: print(*t, file=sys.stderr, flush=True)
        X, D = monde(200, 2026, **ROUTE)
        q = bilan(X, par_lots(D, 1000, np.random.default_rng(2027)))
        dire("duel, nuage", q)
        if q != NUAGE_200:
            sys.exit("NUAGE_200 n’est plus à jour")
        for nom, cas in (("calme", {}), ("tour", ROUTE)):
            X, D = monde(500, 2040, **cas)
            dire(nom, "EKF complet", bilan(X, ekf(D, **COMPLET)))
            dire(nom, "mélange trié", bilan(X, simple(D, "mele", PART, TRI)))
            for N in (300, 1000, 3000):
                dire(nom, N, "particules", bilan(X, par_lots(D, N, np.random.default_rng([2041, N]))))
