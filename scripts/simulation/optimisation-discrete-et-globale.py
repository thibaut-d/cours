"""Valeurs de référence de la leçon « Optimisation combinatoire, évolutionnaire et multiobjectif ».

Écrites dans src/lib/simulateurs/references/optimisation-discrete-et-globale.json par :
node scripts/verifier-code.mjs --ecrire optimisation-discrete-et-globale
Villes inventées, tirées avec la graine 2026 dans un carré de 100 km ; distances à vol d'oiseau arrondies au kilomètre.
Toutes les longueurs sont donc des entiers. Atelier inventé : x lits, y armoires.
"""
import json
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, exp, factorial, floor, log

import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp


def carte(graine, n=20):
    P = np.random.default_rng(graine).integers(0, 101, (n, 2))
    return P, np.rint(np.hypot(*(P[:, None] - P[None]).transpose(2, 0, 1))).astype(int)


longueur = lambda D, t: D[t, np.roll(t, -1, -1)].sum(-1)
P, D = carte(2026)


# 1. Exact : table des sous-ensembles (Bellman, Held et Karp).
def table(D):
    n = len(D) - 1
    C, S = np.full((n, 2**n), 9999, np.int16), np.arange(2**n)
    taille, d = np.bitwise_count(S), D[1:, 1:].astype(np.int16)
    for j in range(n):
        C[j, 1 << j] = D[0, j + 1]
    for k in range(2, n + 1):
        meme = S[taille == k]
        for j in range(n):
            s = meme[meme >> j & 1 == 1]
            C[j, s] = (C[:, s ^ (1 << j)] + d[:, j, None]).min(0)
    fin = C[:, -1] + D[1:, 0]
    trajet, s = [int(fin.argmin())], 2**n - 1
    while len(trajet) < n:
        s ^= 1 << trajet[-1]
        trajet.append(int((C[:, s] + d[:, trajet[-1]]).argmin()))
    boucle = (C + D[1:, :1].astype(np.int16)).min(0)
    front = [0] + [int(boucle[taille == k].min()) for k in range(1, n + 1)]
    return int(fin.min()), [0] + [j + 1 for j in trajet], front


# 2. Exact, autrement : une variable 0 ou 1 par route, et on interdit les boucles séparées.
def entiers(D):
    n = len(D)
    R = np.array([(i, j) for i in range(n) for j in range(i)])
    lignes, bas, haut, suite = [(R == i).any(1) for i in range(n)], [2] * n, [2] * n, []
    while True:
        r = milp(D[R[:, 0], R[:, 1]], integrality=np.ones(len(R)), bounds=Bounds(0, 1), constraints=LinearConstraint(np.array(lignes, float), bas, haut))
        groupe = np.arange(n)
        for i, j in R[r.x > 0.5]:
            groupe[groupe == groupe[i]] = groupe[j]
        boucles = [groupe == g for g in np.unique(groupe)]
        suite.append((round(r.fun), len(boucles)))
        if len(boucles) == 1:
            return suite
        for b in boucles:
            lignes.append(b[R].all(1)), bas.append(0), haut.append(int(b.sum()) - 1)


L, trajet, front = table(D)
programmes = entiers(D)
D60 = carte(2026, 60)[1]
grand = entiers(D60)
proche = [0]  # toujours la ville la plus proche ; à égalité, le plus petit numéro
while len(proche) < 20:
    proche.append(min((int(D[proche[-1], v]), v) for v in range(20) if v not in proche)[1])
petite = [[0, 4, 5, 7], [4, 0, 5, 6], [5, 5, 0, 11], [7, 6, 11, 0]]
exact = dict(villes=P.tolist(), longueur=L, trajet=trajet, longueur_du_trajet=int(longueur(D, np.array(trajet))), front=front,
             proche=int(longueur(D, np.array(proche))), milp=[programmes[0][0], programmes[-1][0]], milp60=[grand[0][0], grand[-1][0]],
             petite=[table(np.array(petite))[0], sorted({int(longueur(np.array(petite), np.array((0, *p)))) for p in permutations((1, 2, 3))})])
comptes = dict(trajets=factorial(19) // 2, dix=factorial(9) // 2, annees=round(factorial(19) / 2 / 1e6 / 3600 / 24 / 365.25), annees_additions=round(factorial(19) * 10 / 1e6 / 3600 / 24 / 365.25), cases=19 * 2**19, cases_utiles=19 * 2**18, additions_programme=19 * 19 * (2**18 - 1), additions=19 * 18 * 2**17,
               plafond=400 * 2**20, cases30=29 * 2**29, routes=comb(20, 2), voisins=20 * 17 // 2, additions4=3 * 2 * 1, voisins60=60 * 57 // 2,
               force=[[n, factorial(n - 1) // 2, (n - 1) * (n - 2) * 2 ** (n - 3)] for n in (4, 5, 10, 15, 20)])

# 3. Atelier en nombres entiers : relaxation en fractions exactes, arrondis, recherche complète.
HEURES, LIMITES, GAINS = ((4, 7), (8, 2)), (36, 40), (9, 15)  # gains en centaines d'euros
permis = lambda p: all(a * p[0] + b * p[1] <= h for (a, b), h in zip(HEURES, LIMITES))
gain = lambda p: GAINS[0] * p[0] + GAINS[1] * p[1]


def relaxation(bas, haut):
    droites = [*zip(HEURES, LIMITES), ((-1, 0), -bas[0]), ((0, -1), -bas[1])] + [(((1, 0), (0, 1))[k], haut[k]) for k in (0, 1) if haut[k] is not None]
    coins = []
    for ((a, b), u), ((c, d), v) in combinations(droites, 2):
        if a * d - b * c:
            p = F(u * d - b * v, a * d - b * c), F(a * v - u * c, a * d - b * c)
            if all(m[0] * p[0] + m[1] * p[1] <= h for m, h in droites):
                coins.append((gain(p), p))
    return max(coins, default=None)


noeuds, meilleur = [], [-1, None]
def chercher(bas=(0, 0), haut=(None, None), nom=""):
    r = relaxation(bas, haut)
    fiche = [nom] + ([round(100 * float(r[0])), *[round(float(v), 2) for v in r[1]]] if r else [None] * 3)
    if r is None:
        return noeuds.append(fiche + ["vide"])
    if r[0] <= meilleur[0]:
        return noeuds.append(fiche + ["borne"])
    libres = [k for k in (0, 1) if r[1][k].denominator > 1]
    if not libres:
        meilleur[:] = [r[0], [int(v) for v in r[1]]]
        return noeuds.append(fiche + ["entier"])
    noeuds.append(fiche + ["coupe"])
    k = libres[0]
    v = floor(r[1][k])
    chercher(bas, tuple(v if i == k else h for i, h in enumerate(haut)), f"{nom} {'xy'[k]}<={v}".strip())
    chercher(tuple(v + 1 if i == k else b for i, b in enumerate(bas)), haut, f"{nom} {'xy'[k]}>={v + 1}".strip())


chercher()
plans = [p for p in product(range(10), repeat=2) if permis(p)]
s = milp([-9, -15], integrality=[1, 1], constraints=LinearConstraint(HEURES, ub=LIMITES))
atelier = dict(noeuds=noeuds, meilleur=[int(100 * meilleur[0]), meilleur[1]], plans=len(plans), force=[100 * gain(max(plans, key=gain)), list(max(plans, key=gain))],
               arrondis=[[x, y, permis((x, y)), 100 * gain((x, y))] for x in (4, 5) for y in (2, 3)], milp=[round(-100 * s.fun), [round(v) for v in s.x]])


# 4. Recherches au hasard ; un trajet dont on calcule la longueur = une évaluation, pour toutes les méthodes.
class Essais:
    def __init__(self, D, optimum, budget, series, graine):
        self.D, self.o, self.B, self.R, self.g, self.n = D, optimum, budget, series, np.random.default_rng(graine), len(D)
        self.L = np.ravel(D)
        self.V = np.array([(i, j) for i in range(self.n - 1) for j in range(i + 2, self.n) if (i, j) != (0, self.n - 1)])

    def tirer(self, *f):
        return np.argsort(self.g.random((*f, self.n)), -1)

    def ecart(self, t, i, j):
        r, p, n = np.arange(0, t.size, self.n), t.ravel(), self.n
        a, b, c, d = p[r + i], p[r + i + 1], p[r + j], p[r + (j + 1) % n]
        return self.L[a * n + c] + self.L[b * n + d] - self.L[a * n + b] - self.L[c * n + d]

    def retourner(self, t, i, j):
        k, i, j = np.arange(self.n), i[:, None], j[:, None]
        return t.ravel()[np.where((k > i) & (k <= j), i + 1 + j - k, k) + np.arange(0, t.size, self.n)[:, None]]

    def bilan(self, b):
        """Écart moyen à l'optimum (%), sa marge à 95 %, part d'optimums (%), pire écart (%)."""
        e = 100 * (b / self.o - 1)
        return dict(moyen=round(float(e.mean()), 1), marge=round(2 * float(e.std(ddof=1)) / self.R**0.5, 2), optimum=round(100 * float(np.mean(b == self.o))), pire=round(float(e.max())))

    def hasard(self):
        b = np.full(self.R, 10**6)
        for _ in range(self.B // 200):
            b = np.minimum(b, longueur(self.D, self.tirer(self.R, 200)).min(1))
        return b

    def descente(self, patience=1.0, une=False):
        """2-opt, premier voisin meilleur dans un ordre tiré ; redémarre après « patience × nombre de voisins » échecs de suite."""
        R, V, g = self.R, self.V, self.g
        t, r, m = self.tirer(R), np.arange(R), len(V)
        l, ordre, k, sans, creux = longueur(self.D, t), np.argsort(g.random((R, m)), 1), np.zeros(R, int), np.zeros(R, int), np.zeros(R, int)
        b, premier = l.copy(), np.zeros(R, int)
        for _ in range(self.B - 1):
            fini = sans >= patience * m
            i, j = V[ordre[r, k]].T
            d = self.ecart(t, i, j)
            ok = (d < 0) & ~fini
            sans, k = np.where(ok, 0, sans + 1), (k + 1) % m
            if ok.any():
                t[ok] = self.retourner(t[ok], i[ok], j[ok])
                l += d * ok
            if fini.any():
                q = np.flatnonzero(fini)
                premier[q] = np.where(creux[q] == 0, l[q], premier[q])
                creux[q] += 1
                if une and creux.min() > 0:
                    return premier
                t[q], ordre[q], sans[q] = self.tirer(len(q)), np.argsort(g.random((len(q), m)), 1), 0
                l[q] = longueur(self.D, t[q])
            b = np.minimum(b, l)
        return b

    def recuit(self, chaud, froid):
        t, m, B, R = self.tirer(self.R), len(self.V), self.B, self.R
        l = longueur(self.D, t)
        b, essais = l.copy(), self.V[self.g.integers(m, size=(B, R))].transpose(0, 2, 1)
        # accepter si U < exp(−d/T), c'est accepter si d < −T · ln U
        plafonds = -(chaud * (froid / chaud) ** (np.arange(B) / B))[:, None] * np.log(1 - self.g.random((B, R)))
        for (i, j), plafond in zip(essais[1:], plafonds[1:]):
            d = self.ecart(t, i, j)
            ok = d < plafond
            if ok.any():
                t[ok] = self.retourner(t[ok], i[ok], j[ok])
                l += d * ok
                b = np.minimum(b, l)
        return b

    def evolution(self, N, croise):
        """N trajets ; deux parents par tournoi de 2 ; croisement ordonné ; une mutation 2-opt ; on garde les N meilleurs."""
        R, n, g, r = self.R, self.n, self.g, np.arange(self.R)[:, None]
        pop = self.tirer(R, N)
        l = longueur(self.D, pop)
        lignes, k, p = N * np.arange(R)[:, None], np.arange(n), n * np.arange(R * N)[:, None]

        def parent():
            c = lignes[..., None] + g.integers(N, size=(R, N, 2))
            q = l.ravel()[c]
            return pop.reshape(-1, n)[np.where(q[..., 1] < q[..., 0], c[..., 1], c[..., 0]).ravel()]
        for _ in range(self.B // N - 1):
            E = parent()
            if croise:
                A, B, c = E, parent(), np.sort(g.integers(n, size=(R * N, 2)), 1)
                m = (k >= c[:, :1]) & (k <= c[:, 1:])
                garde = np.zeros(R * N * n, bool)
                garde[p + A] = m
                reste = np.take_along_axis(B, np.argsort(garde[p + B], 1, kind="stable"), 1)
                E = np.where(m, A, np.take_along_axis(reste, np.maximum(np.cumsum(~m, 1) - 1, 0), 1))
                E = np.where(g.random((R * N, 1)) < croise, E, A)
            i, j = self.V[g.integers(len(self.V), size=R * N)].T
            E = self.retourner(E, i, j).reshape(R, N, n)
            tous, longs = np.concatenate([pop, E], 1), np.concatenate([l, longueur(self.D, E)], 1)
            s = np.argsort(longs, 1, kind="stable")[:, :N]
            pop, l = tous[r, s], longs[r, s]
        return l.min(1)


def duel(D, optimum, budget, series, descente, recuit, evolution, hasard=False):
    e = [Essais(D, optimum, budget, series, [2026, k]) for k in range(4)]
    bilans = dict(descente=e[0].bilan(e[0].descente(descente)), recuit=e[1].bilan(e[1].recuit(*recuit)), evolution=e[2].bilan(e[2].evolution(*evolution)))
    return bilans | (dict(hasard=e[3].bilan(e[3].hasard())) if hasard else {})


# Réglages choisis hors de ce script, avec le même effort : 12 par méthode, 40 passages sur chacune des cartes 101, 102 et 103.
L60 = grand[-1][0]
une = Essais(D, L, 3000, 400, [2026, 9]).descente(une=True)
recherche = dict(vingt=duel(D, L, 5000, 100, 0.9, (10, 1), (20, 0.3), True), soixante=duel(D60, L60, 10000, 60, 0.9, (5, 0.5), (5, 0)),
                 une=dict(part=round(100 * float(np.mean(une == L))), moyenne=round(float(une.mean())), pire=int(une.max())))

# 5. Relief du simulateur : loi exacte d'un marcheur, par puissances de sa matrice.
RELIEF = np.rint(np.interp(np.arange(61), *zip(*((0, 40), (7, 18), (14, 36), (18, 0), (22, 36), (30, 14), (52, 12), (60, 40))))).astype(int)
def matrice(T):
    M = np.zeros((61, 61))
    for i, j in ((i, j) for i in range(61) for j in (i - 1, i + 1) if 0 <= j < 61):
        M[j, i] = 0.5 * (1 if RELIEF[j] <= RELIEF[i] else exp(-(RELIEF[j] - RELIEF[i]) / T) if T else 0)
    return M + np.diag(1 - M.sum(0))


puits = lambda p: [round(100 * float(p[a:b].sum())) for a, b in ((0, 14), (14, 23), (23, 61))]
depart = np.eye(61)[7]
lois = [dict(T=T, N=N, parts=puits(np.linalg.matrix_power(matrice(T), 100000 // N) @ depart)) for T in (0, 1, 4, 40) for N in (1, 20, 200)]
froid = {}
for n in (5000, 100000):
    p = depart
    for q in range(50):
        p = np.linalg.matrix_power(matrice(6 * (1 / 3) ** ((q + 0.5) / 50)), n // 50) @ p
    froid[n] = puits(p)
relief = dict(altitudes=RELIEF.tolist(), lois=lois, refroidi=froid, accepter=[round(100 * exp(-5 / T), 1) for T in (5, 2, 1)], log1=round(exp(24) / 1e9, 1), log2=round(exp(12), -3))


# 6. Stratégie à covariance adaptée (CMA-ES, réglages de base de Hansen), en dimension 2, dans une vallée inclinée de 30 degrés.
def cma(graine, tours=30, n=2):
    g, c, s = np.random.default_rng(graine), np.cos(np.pi / 6), np.sin(np.pi / 6)
    f = lambda x: (c * x[0] + s * x[1]) ** 2 + 100 * (c * x[1] - s * x[0]) ** 2
    N = 4 + int(3 * log(n))
    w = np.array([log((N + 1) / 2) - log(i + 1) for i in range(N // 2)])
    w /= w.sum()
    me = 1 / (w**2).sum()
    cs, cc = (me + 2) / (n + me + 5), (4 + me / n) / (n + 4 + 2 * me / n)
    c1 = 2 / ((n + 1.3) ** 2 + me)
    cm = min(1 - c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me))
    ds, chi = 1 + cs + 2 * max(0, ((me - 1) / (n + 1)) ** 0.5 - 1), n**0.5 * (1 - 1 / (4 * n) + 1 / (21 * n * n))
    m, sig, C, ps, pc, suite = np.array([4.0, 4.0]), 1.0, np.eye(n), np.zeros(n), np.zeros(n), []
    for t in range(1, tours + 1):
        v, B = np.linalg.eigh(C)
        B = B * np.sign(B[0] + 1e-300)
        suite.append((m, sig**2 * C, f(m)))
        y = g.normal(size=(N, n)) * v**0.5 @ B.T
        y = y[np.argsort([f(m + sig * u) for u in y])[: N // 2]]
        pas = w @ y
        m = m + sig * pas
        ps = (1 - cs) * ps + (cs * (2 - cs) * me) ** 0.5 * (B @ (B.T @ pas / v**0.5))
        h = np.hypot(*ps) / (1 - (1 - cs) ** (2 * t)) ** 0.5 < (1.4 + 2 / (n + 1)) * chi
        pc = (1 - cc) * pc + h * (cc * (2 - cc) * me) ** 0.5 * pas
        C = (1 - c1 - cm) * C + c1 * (np.outer(pc, pc) + (1 - h) * cc * (2 - cc) * C) + cm * (y.T * w) @ y
        sig *= exp(cs / ds * (np.hypot(*ps) / chi - 1))
    return suite


def angle(C):
    x, y = np.linalg.eigh(C)[1][:, 1]
    return abs((np.degrees(np.arctan2(y, x)) - 30 + 90) % 180 - 90)


if __name__ == "__main__":
    runs = [cma([2026, k]) for k in range(100)]
    evolutive = dict(alignees=sum(bool(angle(s[-1][1]) < 10) for s in runs), au_depart=sum(bool(s[-1][2] < s[0][2] / 100) for s in runs))

    # 7. « Pas de repas gratuit » : trois candidats, deux coûts possibles, toutes les stratégies à deux essais.
    vus = set()
    for a in range(3):
        for si0, si1 in product([b for b in range(3) if b != a], repeat=2):
            vus.add(sum(min(c[a], c[si1 if c[a] else si0]) == 0 for c in product((0, 1), repeat=3)))

    # 8. Somme pondérée : plans du front que l'on obtient pour au moins un prix par ville, en fractions exactes.
    points = [(k + 1, l) for k, l in enumerate(front)]
    def obtenu(k, l):
        bas = max([F(l - m, k - q) for q, m in points if q < k], default=F(0))
        haut = min([F(m - l, q - k) for q, m in points if q > k], default=None)
        return bas >= 0 and (haut is None or bas <= haut)
    pareto = dict(obtenus=[p for p in points if obtenu(*p)], croissant=all(a < b for a, b in zip(front, front[1:])), seuils=[str(F(298, 17)), 318 - 298, 363 - 318])
    print(json.dumps(dict(exact=exact, comptes=comptes, atelier=atelier, recherche=recherche, relief=relief, evolutive=evolutive, repas=sorted(vus), pareto=pareto), indent=1))
