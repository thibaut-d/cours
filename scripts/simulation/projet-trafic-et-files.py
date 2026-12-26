"""Valeurs de référence de la leçon « Trafic et files d’attente » (projet). Carrefour inventé ; dates en secondes entières, débits en voitures par heure.
Tout le modèle à événements est en nombres entiers : le hasard n’entre que par des comparaisons, aucune sortie ne dépend du dernier bit.
Ce script ne reprend pas les programmes de la leçon : il recompte les files seconde par seconde (« tic ») et compare."""
import json

import numpy as np
from numba import njit

STUDENT = 2.0930240544  # 97,5 %, 19 degrés de liberté
out = {}
rd = lambda v, k=1: round(float(v), k) + 0.0


def arrivees(u, lam):
    b = u < lam / 3600
    n = b.sum(1)
    a = np.full((len(b), n.max()), 10**6, np.int32)
    a[np.arange(n.max()) < n[:, None]] = np.nonzero(b)[1]
    return a, n


def horloge(a, T, g):
    tour, r = np.divmod(a, np.int32(T))
    return tour * np.int32(g) + np.minimum(r, np.int32(g))


def rue(A, T, g, c=1, rangs=(40,), divise=None):
    """Retard total par heure, et la file atteint-elle chaque rang ? Horloge du vert : 2 s de vert par voiture et par voie."""
    a, n = A
    tour, r = divise or np.divmod(a, np.int32(T))
    y, m = tour * np.int32(g) + np.minimum(r, np.int32(g)), a.shape[1]
    e = 2 * (np.arange(m, dtype=np.int32) // c)
    y -= e
    for v in range(c):
        np.maximum.accumulate(y[:, v::c], axis=1, out=y[:, v::c])
    y += e
    d = y + y // np.int32(g) * np.int32(T - g)
    vraie = np.arange(m) < n[:, None]
    return ((d - a) * vraie).sum(1), [((d[:, : -k * c] + 2 * k > a[:, k * c :]) & vraie[:, k * c :]).any(1) for k in rangs]


@njit
def compter(u, seuils, plans, rangs, c, W, F, N, a, d, debut, libre):
    """La même file, une voiture après l’autre : retard total, et un bit par rang atteint."""
    for i in range(len(u)):
        for m in range(len(seuils)):
            n = 0
            for t in range(u.shape[1]):
                a[n] = t
                n += u[i, t] < seuils[m]
            N[m, i] = n
            for k in range(len(plans)):
                T, g, v, total, loin = plans[k, 0], plans[k, 1], -1, 0, 0
                for x in range(c):
                    debut[x] = libre[x] = 0
                for x in range(n):
                    v = v + 1 if v + 1 < c else 0
                    t, b = max(a[x], libre[v]), debut[v]
                    while t >= b + T:
                        b += T
                    if t >= b + g:
                        b += T
                        t = b
                    d[x], total, debut[v] = t, total + t - a[x], b
                    libre[v] = t + 2 if t + 2 < b + g else t + 2 + T - g
                    for j in range(len(rangs)):
                        if x >= rangs[j] * c and d[x - rangs[j] * c] + 2 * rangs[j] > a[x]:
                            loin |= 1 << j
                W[m, k, i], F[m, k, i] = total, loin


def balayer(u, lams, plans, rangs, c):
    W, F, N = np.zeros((len(lams), len(plans), len(u)), np.int64), np.zeros((len(lams), len(plans), len(u)), np.int8), np.zeros((len(lams), len(u)), np.int64)
    a, d, debut, libre = np.zeros((4, u.shape[1] + 1), np.int64)
    compter(u, lams / 3600, plans, rangs, c, W, F, N, a, d, debut, libre)
    return W, F, N


def tic(u, lam, T, g, c=1, k=40):
    """Le même carrefour, compté seconde par seconde, une file par voie, les voitures choisissant les voies à tour de rôle."""
    vient, H = u < lam / 3600, len(u)
    file, pause = np.zeros((H, c), int), np.zeros((H, c), int)
    recu, total = np.zeros(H, int), np.zeros(H, int)
    for t in range(12000):
        if t < 3600:
            file[np.arange(H), recu % c] += vient[:, t]
            recu += vient[:, t]
        elif not file.any():
            break
        if t % T < g:
            passe = (file > 0) & (pause == 0)
            file -= passe
            pause = np.where(passe, 1, np.maximum(pause - 1, 0))
        total += file.sum(1)
    return total


# 1. Carrefour d’aujourd’hui et exemple à la main.
out["charge"] = [rd(800 * 60 / (1800 * 26), 3), rd(400 * 60 / (1800 * 26), 3), rd(1800 * 26 / 60, 0)]
a = np.array([[20, 27, 30, 45, 61]], np.int32)
y = np.maximum.accumulate(horloge(a, 60, 26) - 2 * np.arange(5), axis=1) + 2 * np.arange(5)
out["main"] = [y[0].tolist(), (y // 26 * 60 + y % 26)[0].tolist()]

# 2. Deux écritures du modèle à événements : horloge du vert, et comptage seconde par seconde.
u = np.random.default_rng(1).random((20, 3600))
out["tic"] = [bool((tic(u, lam, T, g, c) == rue(arrivees(u, lam), T, g, c)[0]).all()) for lam, T, g, c in ((800, 60, 26, 1), (800, 50, 28, 1), (860, 60, 36, 1), (800, 60, 26, 2), (1400, 40, 18, 2))]

u = u[:10]
A = arrivees(u, 860)
out["deux_ecritures"] = []
for T, g, c in ((50, 28, 1), (60, 36, 1), (60, 26, 1), (60, 26, 2)):
    (w, x), (W, F, _) = rue(A, T, g, c, (10, 40)), balayer(u, np.array([860]), np.array([(T, g)]), np.array([10, 40]), c)
    out["deux_ecritures"].append(bool((w == W[0, 0]).all() and (x[0] == (F[0, 0] & 1)).all() and (x[1] == (F[0, 0] >> 1)).all()))

# 3. Cas simple : une voiture toutes les 5 s (720/h), cycle 50 s, vert 28 s.
T, g = 50, 28
q, s = 0.2, 0.5
out["simple"] = {"formule": rd((T - g) ** 2 / (2 * T * (1 - q / s)), 2), "vidange": rd((T - g) * q / (s - q), 1), "comptees": rd((T - g) * q, 1), "recul_m": rd(5 * (T - g) / (18 / 6 - 1), 0)}
w = []
for debut in range(5):
    a = np.arange(debut, 3600, 5, dtype=np.int32)[None]
    w.append(rue((a, np.array([a.size])), T, g)[0][0] / a.size)
out["simple"]["evenements"] = [rd(min(w)), rd(max(w)), rd(np.mean(w), 2)]


def densite(lam, T, g, h=0.25, cycles=20):
    q, plein, x = lam / 3600, 2 * h, 15 * h
    n = np.full(round(300 / x), q * h)
    retard = loin = 0.0
    for k in range(round(cycles * T / h)):
        F = np.minimum(np.minimum(n, 0.5 * h), np.append(np.minimum(0.5 * h, (plein - n) / 3)[1:], 0.5 * h))
        F[-1] *= (k * h) % T < g
        n = n + np.append(q * h, F[:-1]) - F
        if k * h >= cycles // 2 * T:
            retard += (n.sum() - n.size * q * h) * h
            i = np.flatnonzero(n > plein / 2)
            loin = max(loin, 300 - x * i[0]) if i.size else loin
    return [rd(retard / (cycles // 2 * q * T)), rd(loin, 0)]


out["simple"]["densite"] = densite(720, T, g)
out["simple"]["densite_fine"] = densite(720, T, g, 0.125, 8)


# 4. Agents : cases de 7,5 m, vitesse 0 à 2 cases par seconde, probabilité de ralentir p. Une voiture après l’autre, de la tête à la queue.
@njit
def rouler(vient, T, g, p, h, L, apres, rang, peloton, duree, trajet, x, v):
    """Voitures passées, retard total et « trois voitures arrêtées à la file, au rang voulu ». Un peloton arrêté au feu peut précéder les arrivées."""
    tete, fin, entree, passees, total, loin = 0, peloton, 0, 0, 0, False
    for k in range(peloton):
        x[k], v[k] = L - 1 - k, 0
    for t in range(duree):
        vert, devant = (t - trajet) % T < g, 10**6
        for k in range(tete, fin):
            avant = x[k]
            libre = min(devant - avant - 1, 2)
            if not vert and avant < L:
                libre = min(libre, L - 1 - avant)
            v[k] = min(v[k] + 1, libre)
            if h.random() < p and v[k] > 0:
                v[k] -= 1
            x[k], devant = avant + v[k], avant
            if avant < L <= x[k]:
                passees, total = passees + 1, total + t - trajet
            if rang and k >= tete + 2 and v[k] == v[k - 1] == v[k - 2] == 0 and x[k - 2] - x[k] == 2 and L - rang - 3 <= x[k] <= L - rang:
                loin = True
        while tete < fin and x[tete] >= L + apres:
            tete += 1
        if t < vient.size:
            entree += vient[t]
            total -= t * vient[t]
        elif tete == fin and entree == 0:
            break
        if entree and (tete == fin or x[fin - 1] > 0):
            x[fin], v[fin], fin, entree = 0, 2, fin + 1, entree - 1
    return passees, total, loin


RIEN, TAMPONS = np.zeros(0, np.int64), np.zeros((2, 4000), np.int64)


def saturation(p, h, apres=9, vert=28, H=600):
    return rd(np.mean([rouler(RIEN, vert, vert, p, h, 100, apres, 0, 40, vert, 0, *TAMPONS)[0] for _ in range(H)]))


def agents(u, lam, T, g, h, p=0.15, L=100, apres=9, rang=0):
    R = [rouler(x, T, g, p, h, L, apres, rang, 0, 9000, round(L / (2 - p)), *TAMPONS) for x in (u < lam / 3600).astype(np.int64)]
    return np.array([x[1] for x in R]), np.array([x[2] for x in R])


h = np.random.default_rng(5)
out["agents"] = {"voitures_28s": [[p, saturation(p, h)] for p in (0.05, 0.15, 0.25)], "route_courte": saturation(0.15, h, 2)}
u = np.random.default_rng(11).random((20, 3600))
out["agents"]["accord"] = []
for lam, T, g in ((600, 60, 26), (800, 50, 28), (800, 60, 26)):
    A = arrivees(u, lam)
    e, x = rue(A, T, g)[0], agents(u, lam, T, g, h)[0]
    out["agents"]["accord"].append([lam, T, g, rd(e.sum() / A[1].sum()), rd(x.sum() / A[1].sum())])
# Faute : deux cases seulement après la ligne. Le feu laisse passer un peu trop de voitures, et le retard d’un feu saturé s’effondre.
out["agents"]["retard_route_courte"] = rd(agents(u, 800, 60, 26, h, apres=2)[0].sum() / arrivees(u, 800)[1].sum())
# Le cas rare et la règle, vus par les agents : heures, retards des événements et des agents, heures où la file atteint 300 m selon chacun.
u = np.random.default_rng(12).random((1000, 3600))
out["agents"]["regle"] = []
for H, lam, T, g in ((1000, 900, 60, 36), (1000, 800, 50, 28), (200, 800, 60, 26), (200, 400, 50, 14)):
    A = arrivees(u[:H], lam)
    (e, (le,)), (x, lx) = rue(A, T, g), agents(u[:H], lam, T, g, h, L=130, rang=40)
    out["agents"]["regle"].append([H, lam, T, g, rd(e.sum() / A[1].sum()), rd(x.sum() / A[1].sum()), int(le.sum()), int(lx.sum())])

# 5. Réglage : 200 heures (graine 2026) ; bilan : 1 000 autres heures (graine 2027). Toutes les vitesses de calcul viennent d’un tableau par rue.
uA, uB = np.random.default_rng(2026).random((2, 200, 3600))
vA, vB = np.random.default_rng(2027).random((2, 1000, 3600))
DUREES = range(40, 121, 10)


def table(u, lam, c=1, rangs=(40,), durees=DUREES, mini=lambda T: 10, maxi=lambda T: T - 16):
    """Retard moyen et part des heures où la file atteint chaque rang, pour chaque réglage de charge inférieure à 1."""
    plans = [(T, g) for T in durees for g in range(mini(T) + mini(T) % 2, maxi(T) + 1, 2) if 1800 * c * g > lam * T]
    if not plans:
        return {}, 0
    W, F, N = balayer(u, np.array([lam]), np.array(plans), np.array(rangs), c)
    return {p: (int(W[0, k].sum()), [int((F[0, k] >> i & 1).sum()) for i in range(len(rangs))]) for k, p in enumerate(plans)}, int(N.sum())


def choisir(tA, tB, heures, perte=8, i=0, limites=True):
    (LA, nA), (LB, nB), bons = tA, tB, []
    for (T, g), (w, loin) in LA.items():
        if (T, T - perte - g) in LB:
            x = LB[T, T - perte - g][0]
            if not limites or (w <= 40 * nA and x <= 40 * nB and 20 * loin[i] <= heures):
                bons.append(((w + x) / (nA + nB), T, g))
    return min(bons, default=None)


assez = lambda T: 77 * T // 100 - 8  # au-delà, l’autre rue n’a plus assez de vert pour 400/h
tB = table(uB, 400, maxi=lambda T: T // 2)
t1, t2 = table(uA, 800, maxi=assez), table(uA, 800, 2, durees=(40, 50, 60), maxi=assez)
out["reglages"] = [choisir(t1, tB, 200)[1:], choisir(t2, tB, 200)[1:]]
out["cycle"] = []  # meilleur partage pour chaque durée de cycle
for T in (30, *DUREES):
    x, y = (table(uA, 800, durees=(T,)), table(uB, 400, durees=(T,), maxi=lambda T: T // 2)) if T == 30 else (({k: v for k, v in t1[0].items() if k[0] == T}, t1[1]), tB)
    m = choisir(x, y, 200, limites=False)
    out["cycle"].append([T, m and m[2], m and rd(m[0])])
PLANS = ((60, 26, 26, 1), (50, 28, 14, 1), (60, 26, 26, 2), (40, 18, 14, 2), (60, 36, 16, 1))
A, B = arrivees(vA, 800), arrivees(vB, 400)
R, out["bilan"] = [], []
for T, gA, gB, c in PLANS:
    w, (loin,) = rue(A, T, gA, c)
    x = rue(B, T, gB)[0]
    R.append((w + x) / (A[1] + B[1]))
    out["bilan"].append([T, gA, gB, c, rd(w.sum() / A[1].sum()), rd(x.sum() / B[1].sum()), rd((w + x).sum() / (A[1] + B[1]).sum()), int(loin.sum())])
# Réserve de 225 m (30 voitures) : heures qui débordent, feu réglé à une voie, puis deux voies.
out["reserve_225"] = [int(rue(A, T, g, c, (30,))[1][0].sum()) for T, g, c in ((50, 28, 1), (40, 18, 2))]
out["paires"] = []
for i, j in ((0, 2), (1, 3), (1, 4)):
    x = R[i] - R[j]
    f = STUDENT / 20**0.5
    out["paires"].append([rd(x.mean(), 2), rd(f * x.std(ddof=1), 2), rd(f * (R[i].var(ddof=1) + R[j].var(ddof=1)) ** 0.5, 2), rd(np.corrcoef(R[i], R[j])[0, 1], 2)])
# La file d’un feu saturé dépend de la durée étudiée : une heure, puis deux.
w2 = np.concatenate([vA[:500], vA[500:]], axis=1)
D = [balayer(x, np.array([600, 900]), np.array([(60, 26)]), np.array([40]), 1) for x in (vA[:500], w2)]
out["duree"] = [[lam, *(rd(W[m, 0].sum() / N[m].sum(), 0) for W, _, N in D)] for m, lam in enumerate((600, 900))]
# Les quatre candidats, toutes les voitures, sur les 500 mêmes pointes : une heure, puis deux.
w3 = np.concatenate([vB[:500], vB[500:]], axis=1)
out["candidats_deux_heures"], RANG = [], np.array([40])
for T, gA, gB, c in PLANS[:4]:
    P = [(balayer(x, np.array([800]), np.array([(T, gA)]), RANG, c), balayer(y, np.array([400]), np.array([(T, gB)]), RANG, 1)) for x, y in ((vA[:500], vB[:500]), (w2, w3))]
    out["candidats_deux_heures"].append([rd((a[0].sum() + b[0].sum()) / (a[2].sum() + b[2].sum())) for a, b in P])

# 6. Balayage : meilleur réglage sur les 200 heures, jugé sur les 1 000 autres. Cycles de 40 à 80 s : à 800/h, les plus longs perdent.
# Le vert de la rue principale y prend de 48 à 66 % du cycle : au-dessous, elle déborde ; au-dessus, l’autre rue attend plus de 40 s.
COURTS, etroit, large = range(40, 81, 10), lambda T: 48 * T // 100, lambda T: 66 * T // 100
out["balayage"] = []
for lam in (700, 760, 800, 840, 860, 880):
    m = choisir(table(uA, lam, durees=COURTS, mini=etroit, maxi=large), tB, 200)
    if m:
        A = arrivees(vA, lam)
        w, (loin,) = rue(A, *m[1:])
        x = rue(B, m[1], m[1] - 8 - m[2])[0]
        m = [*m[1:], rd((w + x).sum() / (A[1] + B[1]).sum()), int(loin.sum())]
    out["balayage"].append([lam, m])
out["voie"] = []
for lam in (800, 1000, 1200, 1400):
    m = choisir(table(uA, lam, 2, durees=(40, 50), mini=lambda T: 16, maxi=lambda T: 24), tB, 200)
    A = arrivees(vA, lam)
    w, (loin,) = rue(A, *m[1:], 2)
    x = rue(B, m[1], m[1] - 8 - m[2])[0]
    out["voie"].append([lam, *m[1:], rd((w + x).sum() / (A[1] + B[1]).sum()), int(loin.sum())])

# 7. Seuil : débit où la file dépasse la réserve dans 5 % des heures, au meilleur des réglages permis. 2 000 heures, débits espacés de 20.
# La marge vient des mêmes heures, retirées au sort 200 fois : 1,96 écart type du seuil. Une voiture après l’autre, tout en entiers.
H, TIRAGES = 2000, 200
LAMS, COTES, RANGS = np.arange(740, 961, 20), np.array([360, 400, 440]), np.array([30, 40, 50])
AUTRES = [(T, g) for T in COURTS for g in range(2 * (T // 10), 34 * T // 100 + 1, 2) if g >= 10]
z = np.random.default_rng(2028)
WB, _, NB = balayer(z.random((H, 3600)), COTES, np.array(AUTRES), RANGS, 1)
# Plus la grande rue a de vert, moins elle déborde : pour chaque cycle et chaque cas, seuls comptent le vert le plus long que l’autre rue supporte (et le suivant, si elle est près de 40 s).
VERTS = {(50, 28), (60, 36)}
for m, perte in ((0, 8), (1, 8), (2, 8), (1, 6), (1, 10)):
    for T in COURTS:
        permis = sorted((T - perte - x, WB[m, k].sum() > 36 * NB[m].sum()) for k, (t, x) in enumerate(AUTRES) if t == T and WB[m, k].sum() <= 44 * NB[m].sum())
        VERTS |= {(T, g) for g, _ in permis[-1 - permis[-1][1] :]}
VERTS = sorted(VERTS)
W, F, N = balayer(z.random((H, 3600)), LAMS, np.array(VERTS), RANGS, 1)
poids = np.vstack([np.ones((1, H)), np.random.default_rng(1).multinomial(H, np.full(H, 1 / H), TIRAGES)]).T
W, N, WB, NB = (x.astype(float) @ poids for x in (W, N, WB, NB))  # sommes d’entiers, exactes
LOIN = [((F >> i) & 1).astype(float) @ poids for i in range(3)]


def seuil(lamB=400, perte=8, i=1, feux=VERTS):
    """Seuil et marge à 95 %, puis le feu qui tient le dernier."""
    m, trouves = list(COTES).index(lamB), []
    for b in range(TIRAGES + 1):
        S = [(0, 0, 0)]
        for T, g in feux:
            k, x = VERTS.index((T, g)), (T, T - perte - g)
            if x not in AUTRES or WB[m, AUTRES.index(x), b] > 40 * NB[m, b]:
                continue
            n = np.where(W[:, k, b] > 40 * N[:, b], H, LOIN[i][:, k, b])
            j = int(np.argmax(n > H / 20))
            if j:
                S.append((int(LAMS[j - 1]) + 20 * (H / 20 - n[j - 1]) / (n[j] - n[j - 1]), T, g))
        trouves.append(max(S))
    return [rd(trouves[0][0], 0), rd(1.96 * np.std([x[0] for x in trouves[1:]], ddof=1), 0), *trouves[0][1:]]


out["seuil"] = {"base": seuil(), "cote_moins": seuil(360), "cote_plus": seuil(440), "perte_6": seuil(perte=6), "perte_10": seuil(perte=10), "reserve_225": seuil(i=0), "reserve_375": seuil(i=2), "feu_28_50": seuil(feux=[(50, 28)]), "feu_36_60": seuil(feux=[(60, 36)])}
# Heures sur 2 000 où la file atteint 300 m, avec 28 s sur 50, puis 36 s sur 60.
out["feux_essayes"] = len(VERTS)
out["deux_feux"] = [[lam, *(int(LOIN[1][list(LAMS).index(lam), VERTS.index(f), 0]) for f in ((50, 28), (60, 36)))] for lam in (800, 820, 840, 860, 880)]
x = np.random.default_rng(2031).random((H, 3600))
a850 = balayer(x, np.array([850]), np.array([(50, 28), (60, 36)]), RANG, 1)[1]
out["a_850"] = a850[0].sum(1).tolist()
x = np.random.default_rng(2029).random((1000, 3600))
DEBITS = (780, 820, 860, 870, 900)  # même réglage, 60 s et 36 s de vert : la moyenne et le cas rare
W1, F1, N1 = balayer(x, np.array(DEBITS), np.array([(60, 36)]), RANG, 1)
out["loin_60_36"] = [[lam, rd(W1[m].sum() / N1[m].sum()), int(F1[m].sum())] for m, lam in enumerate(DEBITS)]
F2 = balayer(np.concatenate([x[:500], x[500:]], axis=1), np.array([840, 860]), np.array([(60, 36)]), RANG, 1)[1]
out["deux_heures"] = [[840, int(F2[0].sum())], [860, int(F2[1].sum())]]

# 8. Formule de Webster (débit 800/h, cycle 50 s, vert 28 s), et 300 heures d’affilée : une arrivée au plus par seconde, puis arrivées de Poisson.
h = np.random.default_rng(2030)
X, UD = 800 * 50 / (1800 * 28), 22**2 / (2 * 50 * (1 - 800 / 1800))
out["webster"] = [rd(UD), rd(0.9 * (UD + X**2 / (2 * (800 / 3600) * (1 - X))))]
S = 300 * 3600
for k in ((h.random(S) < 800 / 3600).astype(int), h.poisson(800 / 3600, S)):
    a = np.repeat(np.arange(S, dtype=np.int32), k)[None]
    y = horloge(a, 50, 28)
    e = 2 * np.arange(a.size, dtype=np.int32)
    y = np.maximum.accumulate(y - e, axis=1) + e
    out["webster"].append(rd((y + y // 28 * 22 - a).mean()))


# 9. Le simulateur de la leçon : même générateur, même heure, une boucle par seconde.
def mulberry(graine):
    M, a = 2**32 - 1, graine
    while True:
        a = (a + 0x6D2B79F5) & M
        t = ((a ^ (a >> 15)) * (1 | a)) & M
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & M)) & M) ^ t
        yield ((t ^ (t >> 14)) & M) / 2**32


out["simulateur"] = []
for lam, T, graine in ((800, 60, 2026), (800, 120, 2026), (800, 60, 2027), (800, 120, 2027), (800, 60, 2028), (800, 120, 2028), (1200, 60, 2026)):
    h, file, libre, plus, total, n = mulberry(graine), 0, 0, 0, 0, 0
    for t in range(3600):
        if next(h) < lam / 3600:
            file, n = file + 1, n + 1
        if file and 5 * (t % T) < 3 * T and t >= libre:
            file, libre = file - 1, t + 2
            if 5 * (libre % T) >= 3 * T or libre // T > t // T:
                libre = (t // T + 1) * T + max(0, t % T + 2 - 3 * T // 5)
        plus, total = max(plus, file), total + file
    out["simulateur"].append([lam, T, graine, n, plus, total, file])
print(json.dumps(out))
