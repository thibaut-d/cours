"""Leçon « EKF, UKF et filtres particulaires » : valeurs de référence, en JSON.
État (a ; c) : avance et côté, en mètres. Tous les filtres d’un duel reçoivent les mêmes relevés ; les trajets sont traités ensemble."""
import json
import math
import pathlib
import sys

import numpy as np

B1, B2 = np.array([12.0, 0.0]), np.array([6.0, 6.0])
BALISES = [B1] * 7 + [B2] * 3
Q, SQ, R = np.diag([0.1**2, 0.05**2]), np.array([0.1, 0.05]), 0.04
r = lambda v, d=2: round(float(v), d) + 0.0
rs = lambda t, d=2: [r(v, d) for v in np.ravel(t)]
rms = lambda e: np.sqrt((e**2).mean())
sortie = {}
h = lambda x, b: np.hypot(x[..., 0] - b[0], x[..., 1] - b[1])

# ——— Un cap mal connu, 10 m de route : tangente, trois points, vraie loi, et couverture de la bande sur a ———
rng = np.random.default_rng(2026)
sortie["cap"] = []
for deg in (3, 5, 10, 20, 30):
    s, D = np.radians(deg), 10.0
    X, w = np.array([0, 3**0.5 * s, -(3**0.5) * s]), np.array([4, 1, 1]) / 6
    f = D * np.cos(X)
    m, u = w @ f, np.sqrt(w @ (f - w @ f) ** 2)
    a = (D + rng.normal(0, 0.1, 100000)) * np.cos(rng.normal(0, s, 100000))
    vraie = D * np.exp(-s * s / 2)
    sortie["cap"].append({
        "deg": deg, "moyenne": r(vraie), "ecart_type": r(np.sqrt(D * D * (1 + np.exp(-2 * s * s)) / 2 - vraie**2)), "ukf": r(m), "ukf_ecart_type": r(u),
        "oubli": r(D * s * s / 2), "couv_ekf": r(100 * np.mean(np.abs(a - D) < 0.196), 0), "couv_ukf": r(100 * np.mean(np.abs(a - m) < 1.96 * np.hypot(u, 0.1)), 0)})


# ——— Les filtres, sur M trajets à la fois ———
def trajets(M, rng, connu=False):
    s = np.ones(M) if connu else np.where(rng.random(M) < 0.5, 1.0, -1.0)
    x, X, Z = np.stack([rng.normal(size=M), 2 * s + 0.2 * rng.normal(size=M)], 1), [], []
    for b in BALISES:
        x = x + [1, 0] + rng.normal(size=(M, 2)) * SQ
        X.append(x)
        Z.append(h(x, b) + 0.2 * rng.normal(size=M))
    return s, np.array(X), np.array(Z)


def cloche(Z, c0, s0, kappa=None, Rf=R, tours=1, ordre2=False):
    """EKF si `kappa` est absent, UKF sinon. `tours` : tangente reprise au même relevé ; `ordre2` : terme de courbure ajouté.
    Rend moyennes, variances et ln de la vraisemblance."""
    M = Z.shape[1]
    x, P, l, o = np.tile([0.0, c0], (M, 1)), np.tile(np.diag([1, s0**2]), (M, 1, 1)), np.zeros(M), []
    for z, b in zip(Z, BALISES):
        x, P = x + [1, 0], P + Q
        if kappa is None:
            y = x
            for _ in range(tours):
                d = h(y, b)
                H = (y - b) / d[:, None]
                PH, m = np.einsum("mij,mj->mi", P, H), d + (H * (x - y)).sum(1)
                S = (PH * H).sum(1) + Rf
                y = x + PH / S[:, None] * (z - m)[:, None]
            if ordre2:  # C : dérivées secondes de la distance
                CP = np.einsum("mij,mjk->mik", (np.eye(2) - H[:, :, None] * H[:, None, :]) / d[:, None, None], P)
                m, S = m + 0.5 * np.trace(CP, axis1=1, axis2=2), S + 0.5 * np.einsum("mij,mji->m", CP, CP)
        else:
            G = np.swapaxes(np.linalg.cholesky((2 + kappa) * P), 1, 2)
            E = np.concatenate([np.zeros((M, 1, 2)), G, -G], 1)
            w = np.r_[kappa, np.full(4, 0.5)] / (2 + kappa)
            d = h(x[:, None] + E, b)
            m = d @ w
            e = d - m[:, None]
            S, PH = e**2 @ w + Rf, np.einsum("i,mi,mij->mj", w, e, E)
        K, nu = PH / S[:, None], z - m
        x, P = x + K * nu[:, None], P - S[:, None, None] * K[:, :, None] * K[:, None, :]
        l = l - 0.5 * (np.log(S) + nu**2 / S)
        o.append((x, np.diagonal(P, axis1=1, axis2=2), l))
    return [np.array(q) for q in zip(*o)]


def recopier(w, u):
    N = len(w)
    return np.minimum(np.searchsorted(np.cumsum(w), (u + np.arange(N)) / N), N - 1)


def particules(Z, N, rng, connu=False, seuil=0.5, large=False):
    """Départ : couloir A si `connu`, une cloche large (celle de l’EKF et de l’UKF) si `large`, sinon moitié dans chaque couloir."""
    M = Z.shape[1]
    c0, s0 = (0.0, 2.01) if large else (2.0 if connu else np.where(np.arange(N) < N / 2, 2.0, -2.0), 0.2)
    p, lw, o = np.stack([rng.normal(size=(M, N)), c0 + s0 * rng.normal(size=(M, N))], 2), np.zeros((M, N)), []
    for z, b in zip(Z, BALISES):
        p = p + [1, 0] + rng.normal(size=p.shape) * SQ
        lw = lw - 0.5 * (z[:, None] - h(p, b)) ** 2 / R
        w = np.exp(lw - lw.max(1, keepdims=True))
        w /= w.sum(1, keepdims=True)
        m = np.einsum("mi,mij->mj", w, p)
        ne, u = 1 / (w**2).sum(1), rng.random(M)
        o.append((m, np.einsum("mi,mij->mj", w, (p - m[:, None]) ** 2), (w * (p[:, :, 1] > 0)).sum(1), ne, (w * (np.abs(p[:, :, 1]) < 1.2)).sum(1)))
        for i in np.flatnonzero(ne < seuil * N):
            p[i], lw[i] = p[i, recopier(w[i], u[i])], 0
    return [np.array(q) for q in zip(*o)]


def grille(Z, connu=False, pas_a=0.1, pas=0.05):
    """Référence : loi exacte à la précision de la grille, avance de −4 à 4 m autour du trajet prévu, deux couloirs."""
    M, g = Z.shape[1], lambda x, m, s: np.exp(-0.5 * ((x - m) / s) ** 2)
    u, demi = np.arange(-round(4 / pas_a), round(4 / pas_a) + 1) * pas_a, np.arange(round(0.95 / pas), round(3.05 / pas) + 1) * pas
    c = demi if connu else np.r_[-demi[::-1], demi]
    p = np.tile((g(u, 0, 1)[:, None] * g(np.abs(c), 2, 0.2)).astype(np.float32), (M, 1, 1))
    A, C = g(u[:, None], u, 0.1), g(c[:, None], c, 0.05)
    A, C = (A / A.sum(0)).astype(np.float32), (C / C.sum(0)).astype(np.float32)
    o = []
    for k, (z, b) in enumerate(zip(Z, BALISES)):
        p = A @ p @ C.T
        d = np.hypot(u[:, None] + k + 1 - b[0], c - b[1])
        p *= np.exp(-0.5 * (z[:, None, None] - d) ** 2 / R).astype(np.float32)
        p /= p.sum((1, 2), keepdims=True)
        qa, qc = p.sum(2).astype(float), p.sum(1).astype(float)
        ma, mc = qa @ u, qc @ c
        o.append((np.stack([ma + k + 1, mc], 1), np.stack([qa @ u**2 - ma**2, qc @ c**2 - mc**2], 1), qc @ (c > 0)))
    return [np.array(q) for q in zip(*o)], (u, c, p)


def melange(Z):
    (a, va, la), (b, vb, lb) = cloche(Z, 2.0, 0.2), cloche(Z, -2.0, 0.2)
    q = 1 / (1 + np.exp(lb - la))
    p = q[..., None]
    m = p * a + (1 - p) * b
    return m, p * (va + (a - m) ** 2) + (1 - p) * (vb + (b - m) ** 2), q


# ——— Duel : 500 trajets, mêmes relevés pour tous ———
M = 500
for nom, connu in (("connu", True), ("inconnu", False)):
    rng = np.random.default_rng(2026 + connu)
    s, X, Z = trajets(M, rng, connu)
    c0, s0 = (2.0, 0.2) if connu else (0.0, 2.01)
    f = {"ekf": cloche(Z, c0, s0)[:2], "ukf": cloche(Z, c0, s0, 1)[:2]}
    if not connu:
        f |= {"part100": particules(Z, 100, rng), "part1000": particules(Z, 1000, rng), "grille": grille(Z)[0],
              "ekf_R4": cloche(Z, c0, s0, Rf=4 * R)[:2], "ekf_R16": cloche(Z, c0, s0, Rf=16 * R)[:2], "ukf05": cloche(Z, c0, s0, 0.5)[:2], "ukf2": cloche(Z, c0, s0, 2)[:2], "ekf_repete": cloche(Z, c0, s0, tours=10)[:2], "ekf_ordre2": cloche(Z, c0, s0, ordre2=True)[:2],
              "part1000_large": particules(Z, 1000, np.random.default_rng(2031), large=True), "pari": cloche(Z, 2.0, 0.2)[:2], "deux": melange(Z)}
    sortie[nom] = {}
    for q, (m, v, *reste) in f.items():
        t = {}
        for k in (6, 9):
            e = m[k] - X[k]
            t[f"r{k + 1}"] = {"a": r(rms(e[:, 0])), "c": r(rms(e[:, 1])), "couv_a": r(100 * np.mean(np.abs(e[:, 0]) < 1.96 * np.sqrt(v[k, :, 0])), 0), "couv_c": r(100 * np.mean(np.abs(e[:, 1]) < 1.96 * np.sqrt(v[k, :, 1])), 0),
                              "biais_a": r(e[:, 0].mean())}
            if k == 9:
                t["r10"]["cote"] = r(100 * np.mean(m[k, :, 1] * s > 0), 0)
            if len(reste) > 2:
                t[f"r{k + 1}"]["mur"] = r(100 * reste[2][k].mean(), 0)
            if reste:
                t[f"r{k + 1}"]["bon"] = r(100 * np.where(s > 0, reste[0][k], 1 - reste[0][k]).mean(), 0)
        sortie[nom][q] = t

# ——— Part que la cloche unique donne au mur, de −1,2 à 1,2 m, au relevé 7 ———
s0 = np.sqrt(2.01**2 + 7 * 0.05**2)
sortie["part_du_mur"] = r(100 * math.erf(1.2 / s0 / 2**0.5), 0)

# ——— Hasard du filtre : mêmes relevés, 100 nuages différents ; écart type de l’avance estimée au relevé 10, en mm ———
s, X, Z = trajets(1, np.random.default_rng(2026), True)
Z, rng = np.repeat(Z, 100, 1), np.random.default_rng(2027)
sortie["hasard_du_nuage"] = [{"N": N, "seuil": q, "a_mm": r(1000 * particules(Z, N, rng, True, q)[0][9][:, 0].std(), 0)} for N, q in ((100, 0.5), (1000, 0), (1000, 0.1), (1000, 0.5), (1000, 1.01))]


# ——— Groupe perdu : 40 relevés d’une balise qui ne départage pas les couloirs, un tous les 25 cm ———
def groupes(N, bruit, M, rng, connu=False, seuil=0.5):
    x, c0 = np.stack([0.5 * rng.normal(size=M), 2 + 0.2 * rng.normal(size=M)], 1), np.where(connu | (np.arange(N) < N / 2), 2.0, -2.0)
    p, lw = np.stack([0.5 * rng.normal(size=(M, N)), c0 + 0.2 * rng.normal(size=(M, N))], 2), np.zeros((M, N))
    suite = []
    for _ in range(40):
        x, p = x + [0.25, 0] + rng.normal(size=x.shape) * SQ, p + [0.25, 0] + rng.normal(size=p.shape) * SQ
        z = h(x, B1) + bruit * rng.normal(size=M)
        lw = lw - 0.5 * ((z[:, None] - h(p, B1)) / bruit) ** 2
        w = np.exp(lw - lw.max(1, keepdims=True))
        w /= w.sum(1, keepdims=True)
        ne, u = 1 / (w**2).sum(1), rng.random(M)
        suite.append((np.median(ne), rms((w * p[:, :, 0]).sum(1) - x[:, 0])))
        for i in np.flatnonzero(ne < seuil * N):
            p[i], lw[i] = p[i, recopier(w[i], u[i])], 0
    haut = (p[:, :, 1] > 0).sum(1)  # après la dernière recopie, comme le simulateur
    return 100 * np.mean(haut == 0), 100 * np.mean(haut == N), suite


sortie["groupes"] = []
for N, bruit, M in ((20, 0.1, 500), (20, 0.3, 500), (20, 1.0, 500), (100, 0.1, 2000), (100, 0.3, 500), (100, 1.0, 500), (500, 0.3, 200)):
    a, b, _ = groupes(N, bruit, M, np.random.default_rng([2026, N, int(10 * bruit)]))
    sortie["groupes"].append({"N": N, "bruit": bruit, "trajets": M, "vrai_perdu": r(a, 1), "autre_perdu": r(b, 1), "un_perdu": r(a + b, 1)})

# ——— Avec et sans recopie, sur les mêmes 40 relevés : couloir connu, 1 000 particules, balise à 0,2 m ———
sortie["recopie"] = {}
for nom, seuil in (("sans", 0), ("avec", 0.5)):
    q = groupes(1000, 0.2, 100, np.random.default_rng(2028), True, seuil)[2]
    sortie["recopie"][nom] = {"ne": rs([v[0] for v in q], 1), "a": r(q[-1][1])}

# ——— À la main : deux points de l’état, un relevé, les poids de trois particules, un écart d’angle ———
d0 = h(np.array([6.0, 2.0]), B1)
f = np.exp(-0.5 * ((6.3 - h(np.array([[6, 2.0], [6, -2], [5.5, 2]]), B1)) / 0.2) ** 2)
nu = np.radians(-179 - 179)
sortie["main"] = {"d": r(d0), "H": rs((np.array([6.0, 2]) - B1) / d0), "avance_1m": r(d0 - h(np.array([7.0, 2]), B1)), "facteurs": rs(f), "poids": rs(f / f.sum()),
                  "log": rs(np.exp([0, -2]) / np.exp([0, -2]).sum()), "nu": r(np.degrees(np.arctan2(np.sin(nu), np.cos(nu))), 0), "loin": rs([h(np.array([8.0, 2]), B2), h(np.array([8.0, -2]), B2)])}

# ——— Appauvrissement : robot à l’arrêt, 40 relevés, 1 000 particules ; valeurs différentes restantes ———
def copies(secousse, graine):
    rng = np.random.default_rng(graine)
    p, lw, x = np.array([5, 2.0]) + rng.normal(size=(1000, 2)) * [1, 0.2], np.zeros(1000), np.array([5.6, 2.1])
    origine = np.arange(1000)
    for _ in range(40):
        p = p + secousse * rng.normal(size=p.shape)
        lw = lw - 0.5 * (h(x, B1) + 0.2 * rng.normal() - h(p, B1)) ** 2 / R
        w = np.exp(lw - lw.max())
        w /= w.sum()
        if 1 / (w**2).sum() < 500:
            j = recopier(w, rng.random())
            p, lw, origine = p[j], np.zeros(1000), origine[j]
    return len(np.unique(p, axis=0)), len(np.unique(origine))


sortie["copies"] = [dict(zip(("secousse", "valeurs", "ancetres"), (q, *copies(q, 2029)))) for q in (0.0, 0.02)]
# Sur 200 autres graines, à la dizaine : médiane, puis étendue de 95 % des essais.
sortie["copies_etendue"] = [rs(np.percentile([copies(q, [2029, i])[k] for i in range(200)], [50, 2.5, 97.5]), -1) for k, q in ((0, 0.0), (1, 0.02))]

# ——— Dimension : a priori N(0,1) et un relevé d’écart type 0,5 par direction ; `tire` : tombé au centre (cas le plus favorable), `modele` : tiré selon le modèle ———
part = (1 / 5) / (1 / 3)
rng, rng2 = np.random.default_rng(2030), np.random.default_rng(2032)
sortie["dimension"] = {"part": r(part), "lignes": []}
for m in (1, 2, 5, 10):
    w = np.exp(-2 * (rng.normal(size=(400, 1000, m)) ** 2).sum(2))
    sortie["dimension"]["lignes"].append({"m": m, "formule": r(1000 * part**m, 0), "tire": r(np.median(w.sum(1) ** 2 / (w**2).sum(1)), 0)})
    w = np.exp(-2 * ((1.25**0.5 * rng2.normal(size=(400, 1, m)) - rng2.normal(size=(400, 1000, m))) ** 2).sum(2))
    sortie["dimension"]["lignes"][-1]["modele"] = r(np.median(w.sum(1) ** 2 / (w**2).sum(1)), 0)

# ——— UKF à 8 nombres, état N(0, I), relevé = somme des carrés (moyenne 8, variance 16) : poids du centre et variance des points ———
sortie["huit"] = []
for kappa in (-5, 0):
    E = math.sqrt(8 + kappa) * np.concatenate([np.zeros((1, 8)), np.eye(8), -np.eye(8)])
    w, y = np.r_[kappa, np.full(16, 0.5)] / (8 + kappa), (E**2).sum(1)
    sortie["huit"].append({"kappa": kappa, "centre": r(w[0]), "moyenne": r((w * y).sum(), 0), "variance": r((w * (y - (w * y).sum()) ** 2).sum(), 0)})


# ——— Le simulateur, refait en Python avec le même générateur (mulberry32, puis Box-Muller) ———
def uniformes(graine):
    s, M32 = graine, 0xFFFFFFFF
    while True:
        s = (s + 0x6D2B79F5) & M32
        t = ((s ^ (s >> 15)) * (1 | s)) & M32
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & M32)) & M32) ^ t
        yield ((t ^ (t >> 14)) & M32) / 4294967296


def simulateur(N, bruit, graine):
    u = uniformes(graine)
    g = lambda n: np.array([math.sqrt(-2 * math.log(1 - next(u))) * math.cos(2 * math.pi * next(u)) for _ in range(n)])
    x = np.array([0, 2.0]) + g(2) * [0.5, 0.2]
    p = g(2 * N).reshape(N, 2) * [0.5, 0.2] + np.stack([np.zeros(N), np.where(np.arange(N) < N / 2, 2.0, -2.0)], 1)
    lw, vide = np.zeros(N), 0
    for k in range(1, 41):
        x = x + [0.25, 0] + g(2) * SQ
        z = h(x, B1) + bruit * g(1)[0]
        p = p + [0.25, 0] + g(2 * N).reshape(N, 2) * SQ
        lw = lw - 0.5 * ((z - h(p, B1)) / bruit) ** 2
        w = np.exp(lw - lw.max())
        w /= w.sum()
        v = next(u)
        if 1 / (w**2).sum() < N / 2:
            p, lw, w = p[recopier(w, v)], np.zeros(N), np.full(N, 1 / N)
        haut = p[:, 1] > 0
        if not vide and haut.sum() in (0, N):
            vide = k
    return {"N": N, "bruit": bruit, "graine": graine, "en_A": int(haut.sum()), "poids_A": r(100 * w[haut].sum(), 0), "vide": vide}


sortie["simulateur"] = [simulateur(N, b, q) for N, b in ((20, 0.1), (20, 0.3), (100, 0.1), (100, 1.0)) for q in (1, 2, 3, 4)]

# ——— Pour les images : le nuage du programme particules.py, et la loi sur le côté, par la grille, au relevé 7 ———
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "contenu/superieur/simulation/filtres-non-lineaires/code"))
sys.dont_write_bytecode = True
import ekf  # noqa: E402
import particules as prog  # noqa: E402

X, z = ekf.trajet()
etapes = list(prog.filtre(z))
sortie["images"] = {
    "vrai": [rs(v) for v in X], "ne": [r(e[2], 0) for e in etapes],
    "nuage": {str(k): [rs(v) for v in etapes[k - 1][0][::8]] for k in (1, 4, 7)},
    "nuage_10": [rs(v) for v in etapes[9][0][::8]],
}
_, (u, c, p) = grille(z[:7, None])
q = p[0].sum(0).astype(float)
sortie["images"]["cote"] = {"c": rs(c[c > 0]), "densite": rs(q[c > 0] / q.sum() / 0.05)}
print(json.dumps(sortie))

# ——— Séries longues, hors du JSON : uv run --no-project --python 3.13 --with numpy==2.3.5 python scripts/simulation/filtres-non-lineaires.py --complet ———
# Environ une minute. Résultats du 24 décembre 2026 :
# - un groupe perdu, bruit 0,1 m, 6 000 trajets : 33,7 % avec 100 particules, 0,9 % avec 500 ;
# - duel, 5 000 autres trajets, erreur sur a au relevé 7 puis sur c au relevé 10, en m : EKF 0,369 et 0,275 ; UKF 0,171 et 0,185 ; deux cloches 0,151 et 0,154 ;
#   1 000 particules 0,151 et 0,183, avec 4 trajets finis du mauvais côté ; 1 000 particules parties d’une cloche large 0,254 et 0,255, 5 du mauvais côté ;
# - 9 vrais trajets sur 5 000 passent sous |c| = 1,2 m : le modèle ne connaît pas le mur ;
# - grille quatre fois plus fine en a, deux fois en c, 20 trajets : moyennes à 0,002 mm près.
if "--complet" in sys.argv:
    dire = lambda *t: print(*t, file=sys.stderr, flush=True)
    for N in (100, 500):
        q = [groupes(N, 0.1, 500, np.random.default_rng([9, N, i]))[:2] for i in range(12)]
        dire("un groupe perdu, bruit 0,1 m, 6 000 trajets,", N, "particules, en % :", r(np.mean([sum(v) for v in q]), 1))
    E = {"ukf": [], "ekf": [], "deux": [], "part1000": [], "part1000_large": []}
    dehors = 0
    for i in range(10):
        rng = np.random.default_rng([10, i])
        s, X, Z = trajets(500, rng)
        dehors += (np.abs(X[:, :, 1]) < 1.2).any(0).sum()
        for q, f in {"ukf": cloche(Z, 0.0, 2.01, 1), "ekf": cloche(Z, 0.0, 2.01), "deux": melange(Z), "part1000": particules(Z, 1000, rng), "part1000_large": particules(Z, 1000, rng, large=True)}.items():
            E[q].append(np.stack([f[0][6][:, 0] - X[6][:, 0], f[0][9][:, 1] - X[9][:, 1], f[0][9][:, 1] * s < 0]))
    for q, e in E.items():
        e = np.concatenate(e, 1)
        dire("duel, 5 000 autres trajets,", q, ": a relevé 7", r(rms(e[0]), 3), "c relevé 10", r(rms(e[1]), 3), "mauvais côté", int(e[2].sum()))
    dire("vrais trajets passés sous |c| = 1,2 m :", dehors, "sur 5 000")
    Z = trajets(20, np.random.default_rng(9))[2]
    dire("grille quatre fois plus fine en a, deux fois en c, 20 trajets : écart maximal des moyennes, en mm", r(1000 * np.abs(grille(Z)[0][0] - grille(Z, False, 0.025, 0.025)[0][0]).max(), 4))
