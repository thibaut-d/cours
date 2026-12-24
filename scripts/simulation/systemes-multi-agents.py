"""Valeurs de référence de la leçon « Simuler une foule d’agents » : route en cercle, automate de Nagel et Schreckenberg.
Une cellule = 7,5 m, un pas = 1 s, vitesse maximale 5 cellules/s. Tout est en nombres entiers : même résultat sur toute machine."""
import json
from itertools import combinations

import numpy as np

KM = 1000 / 7.5  # cellules par km
STUDENT = 2.0930240544  # loi de Student à 19 degrés de liberté, 97,5 % (scipy.stats.t.ppf) ; écrit ici, car importer SciPy prend plusieurs secondes


def depart(L, N, genre, R, vm=5):
    """`egal` : voitures régulières, déjà lancées. `repos` : régulières, à l’arrêt. `tas` : toutes à l’arrêt, pare-chocs contre pare-chocs."""
    x = np.tile(np.arange(N) * L // N if genre != "tas" else np.arange(N), (R, 1)).astype(np.int32)
    v = np.minimum((np.roll(x, -1, 1) - x - 1) % L, vm) if genre == "egal" else np.zeros_like(x)
    return x, v


def pas(x, v, L, p, h, vm=5, p0=None):
    """Un pas pour R routes à la fois. `p0` : probabilité de ralentir d’une voiture arrêtée, si elle diffère de p.
    Les places ne sont pas ramenées entre 0 et L (x % L le fait) : seule la dernière voiture d’une ligne passe par le raccord du cercle."""
    d = np.empty_like(x)
    np.subtract(x[:, 1:], x[:, :-1], out=d[:, :-1])
    d[:, -1] = x[:, 0] + L - x[:, -1]
    d -= 1
    q = p if p0 is None else np.where(v == 0, p0, p)
    v = v + 1
    np.minimum(v, vm, out=v)
    np.minimum(v, d, out=v)
    if p or p0:  # sans hasard, aucun tirage
        v -= h.random(v.shape) < q
        np.maximum(v, 0, out=v)
    return x + v, v


def bouchon(v):
    """Vrai si au moins trois voitures de suite sont à l’arrêt."""
    a = v == 0
    return (a & np.roll(a, 1, 1) & np.roll(a, 2, 1)).any(1)


def suivre(rho, p, L=1000, R=8, debut=1000, fin=2000, genre="egal", graine=2026, vm=5, p0=None):
    """Débit (voitures/h) et part de voitures arrêtées (%), une valeur par route, moyennes de `debut` à `fin`."""
    h, N = np.random.default_rng(graine), int(rho * L + 0.5)
    x, v = depart(L, N, genre, R, vm)
    q, a = np.zeros(R, int), np.zeros(R, int)
    for k in range(fin):
        x, v = pas(x, v, L, p, h, vm, p0)
        if k >= debut:
            q += v.sum(1)
            a += (v == 0).sum(1)
    n = fin - debut
    return 3600 * q / (L * n), 100 * a / (N * n)


# 1. Le générateur du simulateur du site, refait en Python : mêmes tirages, donc mêmes voitures.
def generateur(graine):
    a = graine
    def tirer():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = ((t + ((t ^ (t >> 7)) * (61 | t) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return tirer


def site(par_km, p, graine, L=400):
    N, h, arretees, chemin = 3 * par_km, generateur(graine), 0, 0
    x = [i * L // N for i in range(N)]
    v = [min(5, (x[(i + 1) % N] - x[i] - 1) % L) for i in range(N)]
    for k in range(720):
        d = [(x[(i + 1) % N] - x[i] - 1) % L for i in range(N)]
        v = [max(min(a + 1, 5, e) - (h() < p), 0) for a, e in zip(v, d)]
        x = [(a + b) % L for a, b in zip(x, v)]
        if k >= 600:
            arretees += v.count(0)
            chemin += sum(v)
    return dict(d=par_km, p=p, graine=graine, arretees=arretees, chemin=chemin, x=x[:5], v=v[:5])


simulateur = [site(*r) for r in ((10, 0.3, 2026), (20, 0.3, 2026), (20, 0.3, 2027), (40, 0.5, 2028), (30, 0.1, 2027), (40, 0.0, 2026))]

# 2. Sans hasard : débit exact min(5ρ, 1 − ρ), pour tous les placements sur de petites routes, avec des vitesses de départ tirées.
h, pire = np.random.default_rng(2026), 0.0
for L in (7, 9, 11):
    for N in range(1, L):
        x = np.repeat(np.array(list(combinations(range(L), N))), 4, axis=0)
        v, q = h.integers(0, 6, x.shape), 0
        for k in range(100 + 5 * L * N):
            x, v = pas(x, v, L, 0, h)
            q = q + v.sum(1) * (k >= 100)
        pire = max(pire, float(abs(q / (5 * L * N * L) - min(5 * N / L, 1 - N / L)).max()))

# Sans hasard, départs tirés au sort : après le premier pas, le nombre d’arrêts n’augmente plus et aucun bouchon ne naît.
def depart_tire(par_km, L=400, R=100, T=1000):
    h, N = np.random.default_rng(2026), 3 * par_km
    x = np.sort(np.argsort(h.random((R, L)), 1)[:, :N], 1).astype(np.int32)
    v = h.integers(0, 6, x.shape, dtype=np.int32)
    x, v = pas(x, v, L, 0, h)
    n, b, hausse, nait = (v == 0).sum(1), bouchon(v), False, False
    debut = int(b.sum())
    for _ in range(T):
        x, v = pas(x, v, L, 0, h)
        m, c = (v == 0).sum(1), bouchon(v)
        hausse, nait, n, b = hausse or bool((m > n).any()), nait or bool((c & ~b).any()), m, c
    return dict(d=par_km, hausse=hausse, nait=nait, debut=debut, fin=int(b.sum()))

# Sans hasard, départ pare-chocs contre pare-chocs : quand la dernière voiture à l’arrêt repart-elle ?
def dissoudre(N, L=400):
    x, v = depart(L, N, "tas", 1)
    dernier = 0
    for k in range(1000):
        x, v = pas(x, v, L, 0, np.random.default_rng(0))
        if (v == 0).any():
            dernier = k + 1
    return dernier, round(100 * float((v == 0).mean()))

# Vitesse maximale 1 : le débit exact est connu avec hasard (Schreckenberg et coll., 1995).
def une_cellule(p, rho=0.5):
    q, _ = suivre(rho, p, vm=1, R=10)
    return [round(float(q.mean()) / 3600, 3), round((1 - (1 - 4 * (1 - p) * rho * (1 - rho)) ** 0.5) / 2, 3)]

# 3. Diagramme fondamental : règle A (p = 0,3), règle B (0,2 en roulant, 0,4 à l’arrêt), même départ, même durée ; le départ et les tirages de code/13-diagramme.py.
RHO = (0.075, 0.1, 0.105, 0.1125, 0.13, 0.15, 0.225, 0.3, 0.45, 0.6)
def ligne(rho, **k):
    q, a = suivre(rho, R=20 if rho < 0.4 else 5, genre="repos", **k)  # 5 routes suffisent pour le bout de la courbe
    return [rho, round(float(q.mean())), round(float(a.mean()), 1)]
A = [ligne(r, p=0.3) for r in RHO]
B = [ligne(r, p=0.2, p0=0.4) for r in (0.075, 0.1125, 0.15, 0.225, 0.3)]
# Avec d’autres graines : débits autour du sommet, et écart de B à A (%) à 20 voitures par km.
def debits(rho, graines, **k):
    return [float(suivre(rho, R=20, genre="repos", graine=g, **k)[0].mean()) for g in graines]
TROIS, REGLE_B = (2026, 2027, 2028), dict(p=0.2, p0=0.4)
premier = lambda table, rho: next(q for r, q, _ in table if r == rho)  # graine 2026, déjà simulée
sommet = [[r, premier(A, r)] + [round(q) for q in debits(r, TROIS[1:], p=0.3)] for r in (0.105, 0.1125)]
sommet_B = [premier(B, 0.1125)] + [round(q) for q in debits(0.1125, TROIS[1:], **REGLE_B)]
ecart_AB = [round(100 * (b / a - 1), 1) for a, b in zip([premier(A, 0.15)] + debits(0.15, TROIS[1:], p=0.3), [premier(B, 0.15)] + debits(0.15, TROIS[1:], **REGLE_B))]

# 4. Vitesse des bouchons : décalage qui superpose le mieux les cartes des voitures arrêtées, pour plusieurs écarts de temps.
def vitesse(rho, p, graine, L=1000, R=10, ecarts=(30, 60, 120)):
    h, F = np.random.default_rng(graine), []
    x, v = depart(L, int(rho * L + 0.5), "egal", R)
    for k in range(1300):
        x, v = pas(x, v, L, p, h)
        if k >= 1000:
            f = np.zeros((R, L))
            np.put_along_axis(f, x % L, (v == 0) * 1.0, 1)
            F.append(f)
    F, sortie = np.fft.rfft(np.array(F) - np.mean(F), axis=2), []
    for e in ecarts:
        k = int(np.argmax(np.fft.irfft((np.conj(F[:-e]) * F[e:]).sum((0, 1)), n=L)))
        sortie.append((k - L if k > L / 2 else k) / e * 27)
    return sortie
onde = np.array([vitesse(r, 0.3, g) for r in (0.15, 0.3) for g in TROIS])
# Prévision par le bilan : bouchon supposé plein (débit 0, densité 1) à côté d’une route au débit maximal. Mesure : médiane sur les graines et les trois écarts.
def corde(p, densites, mesure):
    l = [(r, float(suivre(r, p, debut=500, fin=1100)[0].mean()) / 3600) for r in densites]
    r, q = max(l, key=lambda c: c[1])
    return [p, round(-27 * q / (1 - r)), round(float(np.median(mesure)))]
autres = lambda p: [vitesse(0.2, p, g) for g in TROIS]
cordes = [corde(0.1, (0.14, 0.15, 0.16), autres(0.1)), corde(0.3, (0.1, 0.105, 0.11), onde), corde(0.5, (0.06, 0.07, 0.08), autres(0.5))]

# 5. Une barrière se ferme : file comptée voiture par voiture, et file prévue par l’équation.
def barriere(rho=0.075, L=2000, R=200, T=180):
    h, N = np.random.default_rng(2026), int(rho * L + 0.5)
    x, v = depart(L, N, "egal", R)
    for _ in range(500):
        x, v = pas(x, v, L, 0.3, h)
    x = x % L
    o = np.argsort(x, 1)
    x, v, sortie = np.take_along_axis(x, o, 1), np.take_along_axis(v, o, 1), []
    for t in range(1, T + 1):
        d = np.concatenate([x[:, 1:] - x[:, :-1] - 1, L - 1 - x[:, -1:]], 1)
        v = np.minimum(np.minimum(v + 1, 5), d)
        v = np.maximum(v - (h.random(v.shape) < 0.3), 0)
        x = x + v
        if t % 30 == 0:
            n = (v == 0).sum(1)
            sortie.append([t, round(float(n.mean()), 1), round(float(n.std(ddof=1)), 1), *np.percentile(n, [2.5, 97.5], method="nearest").astype(int).tolist(), round(t * 4.7 * rho / (1 - rho), 1)])
    return sortie

# Sortie d’un grand bouchon plein : 400 voitures à l’arrêt, route vide devant.
def sortie_bouchon(p=0.3, p0=0.3, N=400, R=30, T=500, graine=2026):
    """Débit 100 cellules plus loin, et vitesse de l’avant du bloc plein (voitures qui n’ont jamais bougé), en km/h."""
    h, passees = np.random.default_rng(graine), 0
    x, v = np.tile(np.arange(N), (R, 1)), np.zeros((R, N), int)
    for t in range(T):
        if t == 200:
            avant = (x == np.arange(N)).sum()
        d = np.concatenate([x[:, 1:] - x[:, :-1] - 1, np.full((R, 1), 99)], 1)
        ralentit = h.random(v.shape) < np.where(v == 0, p0, p)
        v = np.maximum(np.minimum(np.minimum(v + 1, 5), d) - ralentit, 0)
        passees += int(((x < N + 100) & (x + v >= N + 100)).sum()) * (t >= 200)
        x = x + v
    return round(3600 * passees / (R * (T - 200))), round(27 * float((x == np.arange(N)).sum() - avant) / (R * (T - 200)))

# 6. Premier bouchon, et part du temps avec un bouchon, sur 3 km (400 cellules), départ régulier.
def naissance(par_km, R=100, T=1800, L=400):
    h, premier, avec = np.random.default_rng(2026), np.zeros(R, int), 0
    x, v = depart(L, par_km * L * 3 // 400, "egal", R)
    for k in range(T):
        x, v = pas(x, v, L, 0.3, h)
        b = bouchon(v)
        premier[(premier == 0) & b] = k + 1
        avec += int(b.sum())
    vus = premier[premier > 0]
    return [par_km, len(vus), int(np.percentile(vus, 50, method="nearest")) if len(vus) > R / 2 else None, round(100 * avec / (R * T), 1)]

# Bouchon défini par 2, 3 ou 5 voitures : routes touchées sur 100, et part du temps (%).
def definitions(par_km, R=100, T=1800):
    h, tailles = np.random.default_rng(2026), (2, 3, 5)
    x, v = depart(400, 3 * par_km, "egal", R)
    vu, avec = np.zeros((3, R), bool), np.zeros(3)
    for _ in range(T):
        x, v = pas(x, v, 400, 0.3, h)
        suite = a = v == 0
        for k in range(1, 5):
            suite = suite & np.roll(a, k, 1)
            if k + 1 in tailles:
                b, i = suite.any(1), tailles.index(k + 1)
                vu[i] |= b
                avec[i] += b.sum()
    return [par_km, vu.sum(1).tolist(), np.round(100 * avec / (R * T), 1).tolist()]

# 7. Transitoire, taille de la route, répétitions.
def fenetres(genre):
    h, s = np.random.default_rng(2026), []
    x, v = depart(1000, 150, genre, 20)
    for _ in range(4000):
        x, v = pas(x, v, 1000, 0.3, h)
        s.append((v == 0).sum())
    s = np.array(s) / 30  # % des 150 × 20 voitures
    return [round(float(s[a:b].mean()), 1) for a, b in ((0, 60), (60, 120), (120, 300), (300, 600), (600, 1000), (1000, 2000), (2000, 4000))], np.round(s[29:1800:30], 1).tolist()
(regulier, courbe_r), (tas, courbe_t) = fenetres("egal"), fenetres("tas")
tailles = []
for L in (200, 1000, 4000):
    q, a = suivre(0.15, 0.3, L=L, R=20)
    tailles.append([L, round(float(a.mean()), 1), round(float(a.std(ddof=1)), 1)])

def instants(R=100, T=2000):
    """Marge naïve, avec 1 000 instants d’une même route, et marge vraie, entre routes."""
    h, s, q = np.random.default_rng(2027), [], 0
    x, v = depart(1000, 150, "egal", R)
    for k in range(T):
        x, v = pas(x, v, 1000, 0.3, h)
        if k >= 1000:
            s.append((v == 0).sum(1))
            q = q + v.sum(1)
    s = np.array(s) / 1.5
    m, naive = s.mean(0), 1.96 * s.std(0, ddof=1) / 1000**0.5
    g = m.reshape(-1, 20)
    ic = STUDENT * g.std(1, ddof=1) / 20**0.5
    return m, 3600 * q / 1e6, dict(moyenne=round(float(m.mean()), 1), ecart=round(float(m.std(ddof=1)), 2), naive=round(float(np.median(naive)), 2),
                couvre=round(100 * float((abs(m - m.mean()) < naive).mean())), marge20=round(float(np.median(ic)), 2), extremes=[round(float(m.min()), 1), round(float(m.max()), 1)])
a5, q5, repliques = instants()

# 8. Vitesse maximale 5 (135 km/h, les 100 routes du point 7) ou 4 (108 km/h), avec les mêmes tirages.
q4, a4 = suivre(0.15, 0.3, R=100, graine=2027, vm=4)
memes = dict(a5=round(float(a5.mean()), 1), a4=round(float(a4.mean()), 1), q5=round(float(q5.mean())), q4=round(float(q4.mean())),
             s_ecart=round(float((a4 - a5).std(ddof=1)), 2), s_separes=round(float((a4.var(ddof=1) + a5.var(ddof=1)) ** 0.5), 2), rho=round(float(np.corrcoef(a4, a5)[0, 1]), 2))

# Les 20 routes de code/23-repeter.py, vitesse maximale 5 puis 4, mêmes tirages.
routes = [np.round(suivre(0.15, 0.3, R=20, genre="repos", vm=m)[1], 1).tolist() for m in (5, 4)]

print(json.dumps(dict(
    simulateur=simulateur, sans_hasard=pire < 1e-9, dissoudre=[[n, *dissoudre(n)] for n in (30, 60, 90)], une_cellule=une_cellule(0.3),
    A=A, B=B, sommet=sommet, sommet_B=sommet_B, ecart_AB=ecart_AB,
    onde=[round(float(onde.min())), round(float(onde.max()))], cordes=cordes, barriere=barriere(), sortie=[sortie_bouchon(graine=g) for g in TROIS], sortie_B=[sortie_bouchon(0.2, 0.4, graine=g)[0] for g in TROIS],
    depart_tire=[depart_tire(n) for n in (10, 15, 20, 25, 30, 40)], naissance=[naissance(n) for n in (10, 15, 20)], passage=[naissance(n, R=200)[:2] for n in (13, 14)],
    longue=[naissance(12, R=40, L=n)[1] for n in (400, 4000)], definitions=[definitions(n) for n in (10, 20)],
    regulier=regulier, tas=tas, courbes=[courbe_r, courbe_t], tailles=tailles, repliques=repliques, memes=memes, routes=routes,
    anneau=round(9 / 22 * 27, 1),
), ensure_ascii=False))
