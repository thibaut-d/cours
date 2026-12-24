"""Valeurs de référence du simulateur et des nombres de la leçon « Équations différentielles stochastiques ».

Écrites dans src/lib/simulateurs/references/equations-differentielles-stochastiques.json par :
node scripts/verifier-code.mjs --ecrire equations-differentielles-stochastiques
"""
import json
from math import ceil, erf, exp, log2, pi, sqrt

import numpy as np

TAU, CIBLE, DEPART = 10.0, 20.0, 15.0  # h, °C, °C
G, Y0, T = 0.2, 15.0, 10.0  # bruit multiplicatif inventé : 1/√h, °C, h
R = lambda x, d=3: round(float(x), d) + 0.0


def mulberry(graine, n):
    """Même générateur que celui du site."""
    m = np.uint64(0xFFFFFFFF)
    a = (np.uint64(graine) + np.arange(1, n + 1, dtype=np.uint64) * np.uint64(0x6D2B79F5)) & m
    x = ((a ^ (a >> np.uint64(15))) * (np.uint64(1) | a)) & m
    x = ((x + (((x ^ (x >> np.uint64(7))) * (np.uint64(61) | x)) & m)) & m) ^ x
    return ((x ^ (x >> np.uint64(14))) & m) / 2**32


def simulateur(s, h, duree):
    """Les 400 trajectoires du simulateur, refaites ici."""
    pas = round(duree / h)
    u = mulberry(2026, 400 * pas).reshape(-1, 2)
    r = np.sqrt(-2 * np.log(1 - u[:, 0]))
    z = np.stack([r * np.cos(2 * pi * u[:, 1]), r * np.sin(2 * pi * u[:, 1])], axis=1).reshape(pas, 400)
    x = np.full(400, DEPART)
    for k in range(pas):
        x = x - (x - CIBLE) * h / TAU + s * sqrt(h) * z[k]
    rho = 1 - h / TAU
    v = s * s * h * sum(rho ** (2 * k) for k in range(pas))
    return {"s": s, "h": h, "duree": duree, "moyenne": R(x.mean(), 5), "ecart": R(x.std(), 5), "theorie": [R(CIBLE + (DEPART - CIBLE) * rho**pas, 5), R(sqrt(v), 5)], "cinq": [R(v, 5) for v in x[:5]]}


def brownien():
    """Trajectoire du programme 01, un point sur 512, et sommes des carrés pour 64 et 1 024 morceaux."""
    w = np.append(0, np.cumsum(np.random.default_rng(2026).normal(0, sqrt(1 / 2**17), 2**17)))
    carres = lambda n: np.append(0, np.cumsum(np.diff(w[:: 2**17 // n]) ** 2))
    return {"W": [R(x) for x in w[::512]], "c64": [R(x) for x in carres(64)], "c1024": [R(x) for x in carres(1024)[::8]], "c65536": [R(x) for x in carres(65536)[::1024]]}


def multiplicatif():
    """Erreurs forte et faible sur 20 000 trajectoires, mêmes mouvements browniens pour tous les pas."""
    M, fin = 20000, 256
    w = np.random.default_rng(2028).standard_normal((M, fin)) * sqrt(T / fin)
    exact = Y0 * np.exp(-(1 / TAU + G * G / 2) * T + G * w.sum(axis=1))
    lignes = []
    for n in (4, 8, 16, 32, 64, 128, 256):
        h, d = T / n, w.reshape(M, n, -1).sum(axis=2)
        a, b = np.full(M, Y0), np.full(M, Y0)
        for k in range(n):
            a = a * (1 - h / TAU + G * d[:, k])
            b = b * (1 - h / TAU + G * d[:, k] + G * G / 2 * (d[:, k] ** 2 - h))
        marge = lambda x: R(1.96 * x.std() / sqrt(M), 4)
        lignes.append({"n": n, "em": R(abs(a - exact).mean(), 4), "em_marge": marge(abs(a - exact)), "mil": R(abs(b - exact).mean(), 4), "mil_marge": marge(abs(b - exact)),
                       "faible": R(biais(n), 4), "faible_seul": R(a.mean() - Y0 * exp(-1), 4), "faible_seul_marge": marge(a), "faible_couple": R((a - exact).mean(), 4), "faible_couple_marge": marge(a - exact)})
    return lignes


def programme():
    """Les tirages du programme 03, pour l’image de la convergence faible : pas de 10/64 h."""
    M, n = 20000, 64
    w = sqrt(T / n) * np.random.default_rng(2027).standard_normal((M, n))
    exact, a = Y0 * np.exp(-(1 / TAU + G * G / 2) * T + G * w.sum(axis=1)), np.full(M, Y0)
    for k in range(n):
        a = a * (1 - T / n / TAU + G * w[:, k])
    marge = lambda x: R(1.96 * x.std() / sqrt(M), 4)
    return {"faible": R(biais(n), 4), "seul": R(a.mean() - Y0 * exp(-1), 4), "seul_marge": marge(a), "couple": R((a - exact).mean(), 4), "couple_marge": marge(a - exact)}


def sorties():
    """Part des pièces, parties de l’équilibre, sorties au moins une fois de l’éventail à 95 % ; pas exact de 0,05 h."""
    hasard, M, h = np.random.default_rng(2033), 10000, 0.05
    rho, x, dehors, part = exp(-h / TAU), hasard.standard_normal(10000), np.zeros(M, bool), {}
    for k in range(1, 2001):
        x = rho * x + sqrt(1 - rho * rho) * hasard.standard_normal(M)
        dehors |= abs(x) > 1.96
        if k in (480, 2000):
            part[str(k // 20)] = R(dehors.mean(), 2)
    return part


def additif():
    """Même essai pour la pièce (bruit additif) ; la solution exacte est une somme fine de secousses pondérées."""
    M, fin = 3000, 4096
    w = np.random.default_rng(2029).standard_normal((M, fin)) * sqrt(T / fin)
    t = (np.arange(fin) + 0.5) * T / fin
    exact = 0.5 * (w * np.exp(-(T - t) / TAU)).sum(axis=1)
    sortie = []
    for n in (4, 8, 16, 32, 64):
        h, d, a = T / n, w.reshape(M, n, -1).sum(axis=2), np.zeros(M)
        for k in range(n):
            a = a * (1 - h / TAU) + 0.5 * d[:, k]
        e = abs(a - exact)
        sortie.append({"n": n, "forte": R(e.mean(), 4), "marge": R(1.96 * e.std() / sqrt(M), 4)})
    return sortie


# Moments exacts d’Euler-Maruyama pour dy = −y/τ dt + γ·y dW : biais de la moyenne, variances d’un tirage et d’une différence.
biais = lambda n: Y0 * (1 - T / n / TAU) ** n - Y0 * exp(-T / TAU)
variance = lambda n: Y0**2 * (((1 - T / n / TAU) ** 2 + G * G * T / n) ** n - (1 - T / n / TAU) ** (2 * n))


def covariance(n):
    h = T / n
    c, C = 1 - h / TAU, 1 - 2 * h / TAU
    return Y0**2 * ((c * c * C + 2 * c * G * G * h) ** (n // 2) - (c * c * C) ** (n // 2))


difference = lambda n: variance(n) + variance(n // 2) - 2 * covariance(n)


def couts(eps):
    """Nombre de pas pour un écart quadratique moyen eps, biais compris, chaque méthode à son meilleur réglage."""
    un = min((n * variance(n) / (eps**2 - biais(n) ** 2), n) for n in range(2, 6000) if abs(biais(n)) < eps)
    niveaux, extrapole = [], []
    for n0 in (2, 4, 6, 8, 10, 12, 16):
        for L in range(12):
            b = biais(n0 * 2**L)
            if abs(b) < eps:
                q = sqrt(variance(n0) * n0) + sum(sqrt(difference(n0 * 2**k) * 1.5 * n0 * 2**k) for k in range(1, L + 1))
                niveaux.append((q * q / (eps**2 - b * b), n0, L))
    for n in range(4, 400, 2):
        b = 2 * biais(n) - biais(n // 2)
        if abs(b) < eps:
            v = 4 * variance(n) + variance(n // 2) - 4 * covariance(n)
            extrapole.append((1.5 * n * v / (eps**2 - b * b), n))
    m, e = min(niveaux), min(extrapole)
    return {"eps": eps, "direct": float(f"{un[0]:.3g}"), "direct_n": un[1], "niveaux": float(f"{m[0]:.3g}"), "niveaux_n0": m[1], "niveaux_L": m[2], "extrapole": float(f"{e[0]:.3g}"), "extrapole_n": e[1],
            "tirages_exacts": float(f"{Y0**2 * exp(-2) * (exp(G * G * T) - 1) / eps**2:.3g}")}


def essais_niveaux(eps, essais):
    """Refait tout le calcul `essais` fois avec de vrais tirages : écart quadratique moyen obtenu, niveaux puis extrapolation."""
    hasard, c = np.random.default_rng(2030), couts(eps)

    def paire(n, N):
        h, a, b = T / n, np.full(N, Y0), np.full(N, Y0)
        for _ in range(n // 2):
            p, q = sqrt(h) * hasard.standard_normal((2, N))
            a *= (1 - h / TAU + G * p) * (1 - h / TAU + G * q)
            b *= 1 - 2 * h / TAU + G * (p + q)
        return a, b

    n0, L = c["niveaux_n0"], c["niveaux_L"]
    V = [variance(n0)] + [difference(n0 * 2**k) for k in range(1, L + 1)]
    C = [n0] + [1.5 * n0 * 2**k for k in range(1, L + 1)]
    lam = sum(sqrt(v * k) for v, k in zip(V, C)) / (eps**2 - biais(n0 * 2**L) ** 2)
    N = [ceil(lam * sqrt(v / k)) for v, k in zip(V, C)]
    n = c["extrapole_n"]
    b = 2 * biais(n) - biais(n // 2)
    Ne = ceil((4 * variance(n) + variance(n // 2) - 4 * covariance(n)) / (eps**2 - b * b))
    ml, ex = [], []
    for _ in range(essais):
        ml.append(paire(n0, N[0])[0].mean() + sum((lambda p: (p[0] - p[1]).mean())(paire(n0 * 2**k, N[k])) for k in range(1, L + 1)))
        a, d = paire(n, Ne)
        ex.append((2 * a - d).mean())
    ecart = lambda l: sqrt(np.mean((np.array(l) - Y0 * exp(-1)) ** 2))
    return {"eps": eps, "essais": essais, "niveaux": R(ecart(ml), 3), "extrapole": R(ecart(ex), 3)}


def densite():
    """Histogramme de 5 000 trajectoires de la pièce à 10 h (pas de 0,5 h, celles du programme 02) contre la cloche."""
    hasard, u = np.random.default_rng(2026), np.full(5000, DEPART)
    for _ in range(20):
        u = u - (u - CIBLE) / TAU * 0.5 + 0.5 * (sqrt(0.5) * hasard.standard_normal(5000))
    bords = np.arange(14, 22.51, 0.5)
    m, e = CIBLE - 5 * exp(-1), 0.5 * sqrt(TAU / 2 * (1 - exp(-2)))
    x = np.linspace(17, 19, 2001)
    # Part attendue pour Euler-Maruyama lui-même, avec son pas de 0,5 h.
    mp, ep = CIBLE - 5 * 0.95**20, sqrt(0.125 * sum(0.95 ** (2 * k) for k in range(20)))
    aire = lambda v: (1 + erf((v - mp) / (ep * sqrt(2)))) / 2
    p = np.exp(-((x - m) ** 2) / (2 * e * e)) / (e * sqrt(2 * pi))
    return {"comptes": np.histogram(u, bords)[0].tolist(), "part": R(((u > 17) & (u < 19)).mean(), 3), "theorie": R((p[1:] + p[:-1]).sum() * 0.0005, 3), "part_pas": R(aire(19) - aire(17), 3), "m": R(m), "e": R(e)}


def langevin():
    """dX = −V′(X) dt + √2 dW : cloche V = x²/2, puis deux creux V = 2(x² − 1)²."""
    hasard = np.random.default_rng(2031)

    def lancer(pente, h, M, x0):
        x = np.full(M, x0)
        with np.errstate(all="ignore"):
            for _ in range(round(20 / h)):
                x = x - pente(x) * h + sqrt(2 * h) * hasard.standard_normal(M)
        return x

    cloche = [{"h": h, "variance": R(lancer(lambda x: x, h, 20000, 0.0).var(), 2), "theorie": R(1 / (1 - h / 2))} for h in (0.1, 0.5, 1.0)]
    deux = lambda x: 8 * x * (x * x - 1)
    z = np.linspace(-4, 4, 8001)
    f = np.exp(-2 * (z * z - 1) ** 2)
    f /= f.sum() * 0.001
    # Loi visée par Euler-Maruyama avec h = 0,01, sur une grille : 2 048 pas du noyau de transition.
    g, dg = np.linspace(-2.6, 2.6, 521), 0.01
    noyau = np.exp(-((g[:, None] - (g - 0.01 * deux(g))) ** 2) / 0.04)
    for _ in range(11):
        noyau = noyau @ noyau
        noyau /= noyau.sum(axis=0)
    loi = noyau[:, 260]
    milieu_pas = (loi * np.clip((0.5 - abs(g)) / dg + 0.5, 0, 1)).sum()
    sortie = {"cloche": cloche, "milieu_pas": R(milieu_pas), "milieu": R(f[abs(z) < 0.49999].sum() * 0.001, 3), "deux": []}
    for h in (0.01, 0.1):
        x = lancer(deux, h, 10000, 1.0)
        reste = np.abs(np.nan_to_num(x, nan=1e9)) < 10
        # Avec h = 0,1, le calcul est chaotique : une seule décimale est reproductible d’une machine à l’autre.
        d = {"h": h, "temps": 20, "perdues": R((~reste).mean(), 1)}
        if h == 0.01:
            d |= {"gauche": R((x < 0).mean(), 2), "milieu": R((abs(x) < 0.5).mean(), 2), "comptes": np.histogram(x, np.arange(-2, 2.01, 0.2))[0].tolist()}
        sortie["deux"].append(d)
    return sortie


def meteo(m, sd=3.5):
    """Dehors irrégulier, écart type sd, mémoire m (heures) : écart type de la pièce, bruit blanc puis vrai modèle à deux états."""
    vrai = lambda h: sd * sqrt(2 * m * (h - m * (1 - exp(-h / m)))) / TAU
    s = sd * sqrt(2 * m) / TAU
    return {"m": m, "s": R(s, 3), "blanc": R(sd * sqrt(m / TAU)), "vrai": R(sd * sqrt(m / (m + TAU))), "rapport": R(sqrt(1 + m / TAU)), "dix_min": [R(s * sqrt(1 / 6)), R(vrai(1 / 6))]}


def meteo_essai(m, sd=3.5):
    """Le modèle à deux états, simulé : 4 000 pièces pendant 400 h, pas de 0,1 h."""
    hasard, h = np.random.default_rng(2032), 0.1
    d, u = sd * hasard.standard_normal(4000), np.zeros(4000)
    for _ in range(4000):
        u, d = u + h * (d - u) / TAU, d - h * d / m + sd * sqrt(2 * h / m) * hasard.standard_normal(4000)
    return R(u.std(), 2)


if __name__ == "__main__":
    ordres, add = multiplicatif(), additif()
    pente = lambda l, c, i: R(log2(l[i][c] / l[i + 1][c]), 2)
    print(json.dumps({
        "simulateur": [simulateur(s, h, d) for s in (0.25, 0.5, 1) for h in (0.5, 2.5, 5, 25) for d in (25, 100)],
        "brownien": brownien(),
        "eventail": {"variance": 0.25 * TAU / 2, "ecart": R(sqrt(1.25)), "demi": R(1.96 * sqrt(1.25), 2)},
        "sorties": sorties(), "isolee": {"equilibre": R(5 + 600 / 20), "s_garde": R(1.96 * sqrt(0.25 * 20 / 2), 2), "s_moitie": R(1.96 * sqrt(0.0625 * 20 / 2), 2)},
        "pas": [{"h": h, "ecart": R(sqrt(1.25 / (1 - h / 20)))} for h in (0.5, 1, 2, 5, 10, 15)],
        "vent": {"moyenne": R(Y0 * exp(-1)), "mediane": R(Y0 * exp(-1.2)), "strato": R(Y0 * exp(-0.8))},
        "ordres": ordres, "programme": programme(), "additif": add,
        "pentes": {"em": [pente(ordres, "em", i) for i in range(6)], "mil": [pente(ordres, "mil", i) for i in range(6)], "additif": [pente(add, "forte", i) for i in range(4)]},
        "couts": [couts(e) for e in (0.05, 0.02, 0.005, 0.002)],
        "essais": essais_niveaux(0.05, 200),
        "densite": densite(), "langevin": langevin(),
        "meteo": [meteo(m) for m in (1, 48)], "meteo_essai": [meteo_essai(m) for m in (1, 48)],
    }, ensure_ascii=False))
