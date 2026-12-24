"""Référence de « Reconstruction tomographique » (J7). Les programmes de la leçon font les calculs ; ce script les relance,
les contrôle par des chemins séparés, et ajoute les nombres des cartes. Le duel et la confirmation
se lisent dans duel.txt et confirmer.txt. `--complet` : grandes séries, sans changer le JSON.
Trop longues pour le contrôle courant, elles donnent des nombres recopiés à la main : carte 22 et son image (marche),
volets 12 et 17 (réglages, valeurs négatives), 18 (γ = 0,1), 26 (38 cases réparées), 27 (variation totale à 9 angles et
20 000 photons : règle tenue avec 10 lots de témoins sur 10 ; étendue des bulles vues selon la coupe et selon γ), et
69 % puis 76 % dans l’explication du simulateur (dix seuils à 8 000 photons). Les comparer à cette sortie après tout changement."""
import os

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from scipy.stats import beta, binomtest, norm

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "contenu/superieur/simulation/projet-tomographie/code"))
import incidents  # noqa: E402
import piece  # noqa: E402
from confirmer import REGLAGES, juger, tv  # noqa: E402
from duel import duel  # noqa: E402
from filtre import ROND, filtree  # noqa: E402
from juger import ZONE, basse, creux, haute, lot, seuil  # noqa: E402
from mesure import FINS, METAL, compter, ombres  # noqa: E402
from plan import DOSES, NOMBRES  # noqa: E402
from tv import iterative, matrice  # noqa: E402

BULLE = (1, 1)
ar = lambda v, d=1: round(float(v), d) + 0.0
pc = lambda f, k, n: ar(100 * f(int(k), n))


def verite(P):
    """Atténuation moyenne de chaque pixel, d’après 25 points ; tous les contours sont ici des cercles."""
    x = np.zeros((len(P), 200, 200))
    for i, p in enumerate(P):
        for a, b, r, _, _, v in p:
            x[i] += v * (np.square(FINS - a) + np.square(-FINS - b)[:, None] <= r * r)
    return METAL * x.reshape(-1, 40, 5, 40, 5).mean((2, 4))


def erreur(X, V):
    """Erreur typique par pixel, dans le rond de 18 mm, en % du métal."""
    return 100 / METAL * np.sqrt(np.mean((X - V)[:, ROND] ** 2))


# --- 1. Contrôles séparés -----------------------------------------------------------------------------------------------
def controles():
    # Second chemin : on avance le long du rayon, par pas de 0,01 mm, et l’on compte les points de métal.
    P, pire = lot(8, 1, (3, 0.15)), 0
    t = (np.arange(3600) + 0.5) / 100 - 18
    for i in (1, 4):
        phi, s, y = i * np.pi / 9, FINS[:, None], 0
        for a, b, p, q, w, v in P[0]:
            da, db = s * np.cos(phi) - t * np.sin(phi) - a, s * np.sin(phi) + t * np.cos(phi) - b
            y = y + v * (((da * np.cos(w) + db * np.sin(w)) / p) ** 2 + ((db * np.cos(w) - da * np.sin(w)) / q) ** 2 <= 1)
        part = np.exp(-METAL * y.sum(1) / 100).reshape(40, 5).mean(1)
        pire = max(pire, np.abs(part - ombres(P, 9)[0, i]).max())
    P = lot(3, 2, BULLE)
    X = filtree(-np.log(ombres(P, 48)), 1)
    plein = piece.marge(*np.meshgrid(np.arange(40) - 19.5, 19.5 - np.arange(40))) > 4
    vus = np.abs(piece.fabriquer(np.random.default_rng(3), 50, BULLE)[:, 4, :2])
    return {
        "ombres_ok": bool(pire < 2e-3), "metal": ar(X[:, plein].mean() / METAL, 2), "dans_la_piece": bool(np.hypot(*vus.T).max() < 13),
        "zone": int(ZONE.sum()), "part_de_la_zone": ar(100 * ZONE.sum() / (np.pi * (256 - 25 - 4 - 4)), 0),
    }


def cartes():
    s29 = [[n, pc(basse, n, n)] for n in (10, 20, 28, 29, 59, 200)]
    part = np.exp(-METAL * 32)
    return {
        "regle": ar(np.pi * 16, 1), "part_32mm": ar(part, 3), "y_32mm": ar(METAL * 32, 2), "photons_12": ar(16000 / 12, 0),
        "comptes": ar(16000 / 12 * part, 0), "bruit_y": ar(1 / np.sqrt(16000 / 12 * part), 3), "ombre_bulle": ar(2 * METAL, 3),
        "sans_rate": s29, "exemples": {f"{k}/{n}": [pc(basse, k, n), pc(haute, n - k, n)] for k, n in ((19, 20), (38, 40), (190, 200), (380, 400), (1900, 2000))},
        "fausses_max": {n: int(max(k for k in range(n) if haute(k, n) <= 0.05)) for n in (100, 200, 400)},
        "vues_min": {n: int(min(k for k in range(1, n + 1) if basse(k, n) >= 0.9)) for n in (29, 100, 200, 400)},
    }


# --- 2. Plan, duels, incidents --------------------------------------------------------------------------------------------
def plan(N):
    sans, avec = ombres(lot(1, 200), N), ombres(lot(3, 200, BULLE), N)
    ligne = {}
    for dose in DOSES:
        rng = np.random.default_rng([2026, N, dose])
        c = [creux(filtree(compter(p, 1000 * dose, rng))) for p in (sans, avec)]
        k = int(np.sum(c[1] > seuil(c[0])))
        ligne[dose] = {"vues": k, "moins": pc(basse, k, 200), "seuil": ar(seuil(c[0])), "ok": bool(basse(k, 200) >= 0.9), "temps": N + dose}
        if (N, dose) == (12, 16):
            saines = creux(filtree(compter(ombres(lot(2, 200), N), 16000, rng)))
            f = int(np.sum(saines > seuil(c[0])))
            ligne[dose] |= {"fausses": f, "plus": pc(haute, f, 200), "temoins": ar_liste(c[0]), "bulles": ar_liste(c[1])}
    return N, ligne


def ar_liste(v):
    """Compte des creux par tranche de 2 %, de 0 à 60 : assez pour dessiner l’histogramme."""
    return np.histogram(v, np.arange(0, 62, 2))[0].tolist()


def resume(x):
    f, v = int(x[:200].sum()), int(x[200:].sum())
    return {"vues": v, "moins": pc(basse, v, 200), "fausses": f, "plus": pc(haute, f, 200)}


def apparier(a, b):
    n = int(np.sum(a[200:] & ~b[200:])), int(np.sum(b[200:] & ~a[200:]))
    return {"premiere_seule": n[0], "seconde_seule": n[1], "p_petit": bool(binomtest(n[0], sum(n)).pvalue < 1e-4)}


def beau():
    """12 angles, 16 000 photons : la TV trop forte donne la plus belle image et rate des bulles."""
    images = []

    def garder(f):
        def g(y):
            images.append(f(y))
            return images[-1]
        return g
    a, b = duel(12, 16000, (garder(filtree), garder(lambda y: iterative(y, 0.2))))
    P = lot(3, 200, BULLE)[:100]
    V = verite(P)
    e = [100 / METAL * np.sqrt(np.mean((X[400:500] - V)[:, ROND] ** 2, 1)) for X in images]
    perdue = int(np.flatnonzero(a[200:300] & ~b[200:300])[0])  # première bulle vue par l’une, perdue par l’autre
    vue = lambda X: np.round(100 * X / METAL).astype(int).tolist()
    return {
        "filtree": resume(a), "tv": resume(b), "erreurs": [ar(x.mean()) for x in e], "tv_plus_juste": int(np.sum(e[1] < e[0])), "pieces": 100,
        "perdue": perdue, "place": ar_place(P[perdue, 4, :2]), "vrai": vue(V[perdue]), "images": [vue(X[400 + perdue]) for X in images],
        "creux": [ar(creux(X[[400 + perdue]])[0]) for X in images], "seuils": [ar(seuil(creux(X[:200]))) for X in images],
    } | apparier(a, b)


def ar_place(p):
    return [ar(v, 2) for v in p]


def crime():
    """Mesures fabriquées avec la matrice qui sert à reconstruire ; 9 angles, 16 000 photons, TV."""
    lots, M = (lot(1, 200), lot(3, 200, BULLE)), matrice(9)
    part = np.concatenate([np.exp(-verite(P)[:, ROND] @ M.T).reshape(-1, 9, 40) for P in lots])
    vrai = np.concatenate([ombres(P, 9) for P in lots])
    B = lots[1][:50]
    vraie, floue = np.log(ombres(B, 9) / ombres(B[:, :4], 9)), (verite(B[:, :4]) - verite(B))[:, ROND] @ M.T
    c = creux(iterative(compter(part, 16000, np.random.default_rng([2026, 9, 16000, 3])), 0.07))
    return {"vues": int(np.sum(c[200:] > seuil(c[:200]))), "ombre_bulle": [ar(vraie.max(2).mean(), 2), ar(floue.reshape(-1, 9, 40).max(2).mean(), 2)], "ecart_modele": ar(np.sqrt(np.mean(np.log(part / vrai) ** 2)), 3), "bruit": ar(np.sqrt(np.mean(9 / 16000 / vrai)), 3)}


CAS = ("normal", "petite", "fissure", "bord", "morte", "reparee", "axe25", "axe", "lampe", "lampe_i0", "lampe_pose")
RISQUE = 0.05 / (2 * len(REGLAGES))  # 5 % partagés entre toutes les bornes de la confirmation


def compte(f, v, n=400):
    return {"vues": v, "moins": pc(basse, v, n), "fausses": f, "plus": pc(haute, f, n), "ok": bool(basse(v, n) >= 0.9 and haute(f, n) <= 0.05)}


def ensemble(c):
    """Les deux bornes du réglage choisi, si l’on veut que les vingt bornes de confirmer.py soient justes ensemble à 95 %."""
    return ar(100 * beta.ppf(RISQUE, c["vues"], 401 - c["vues"])), ar(100 * beta.ppf(1 - RISQUE, c["fausses"] + 1, 400 - c["fausses"]))


def essai(defaut, options):
    return compte(*juger(12, 20000, lot(5, 400), defaut, **options))


def dix_lots(N, dose, methode=filtree):
    """La procédure entière, refaite avec 10 lots de témoins et 1 000 nouvelles pièces de chaque sorte."""
    r = np.random.default_rng([2026, 100, N, dose])
    par_200 = lambda P: np.concatenate([ombres(P[i:i + 200], N) for i in range(0, len(P), 200)])  # bien plus vite que d’un bloc
    ct, cs, cb = (creux(methode(compter(par_200(P), dose, r))) for P in (lot(101, 2000), lot(102, 1000), lot(103, 1000, BULLE)))
    s = [seuil(ct[i:i + 200]) for i in range(0, 2000, 200)]
    v, f = ([int(np.sum(c > x)) for x in s] for c in (cb, cs))
    return {"vues": [ar(k / 10) for k in v], "fausses": [ar(k / 10) for k in f], "plus": pc(haute, max(f), 1000), "tiennent": sum(compte(a, b, 1000)["ok"] for a, b in zip(f, v))}


def chaque_jour(panne):
    """Lampe à 82 % : part des jours où une pièce saine et une pièce à bulle la révèlent, puis avec I₀ mesuré (alerte sous 95 %)."""
    vue = 1 - (1 - panne["fausses"] / 400) * panne["vues"] / 400
    n = 40 * 20000 / 12
    return {"deux_pieces": ar(100 * vue, 0), "avec_i0": ar(100 * (1 - (1 - vue) * norm.sf((0.95 - 0.82) * n / np.sqrt(0.82 * n))), 0)}


# --- 3. Le simulateur : une pièce, un bruit écrit d’avance ---------------------------------------------------------------------
def hasard(graine):
    """mulberry32, puis Box-Muller : le même que dans src/lib/simulateurs/lecons/projet-tomographie.ts."""
    m32 = 0xFFFFFFFF
    s = graine

    def u():
        nonlocal s
        s = (s + 0x6D2B79F5) & m32
        t = ((s ^ (s >> 15)) * (1 | s)) & m32
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & m32)) & m32) ^ t
        return ((t ^ (t >> 14)) & m32) / 4294967296
    return lambda: np.sqrt(-2 * np.log(1 - u())) * np.cos(2 * np.pi * u())


def simulateur():
    P = np.concatenate([piece.PLAN, [(2.5, -2.7, 1, 1, 0, -1)]])[None]
    sorties = []
    for N in (6, 12, 24, 48):
        part = ombres(P, N)
        for dose in (8, 16, 24):
            g, I0 = hasard(2026), 1000 * dose / N
            y = np.array([-np.log(max(I0 * p + np.sqrt(I0 * p) * g(), 1) / I0) for p in part.ravel()]).reshape(1, N, 40)
            X = filtree(y)
            sorties.append({"N": N, "dose": dose, "creux": ar(creux(X)[0], 2), "ligne": [ar(v, 3) for v in 100 * X[0, 22, 2:38:5] / METAL]})
    return sorties


# --- 4. Grandes séries ------------------------------------------------------------------------------------------------------------
def complet():
    dire = lambda *a: print(*a, file=sys.stderr, flush=True)
    for N, dose, m in ((9, 16000, tv), (9, 20000, tv), (18, 20000, filtree), (12, 8000, filtree), (48, 8000, filtree)):
        x = dix_lots(N, dose, m)
        dire("dix lots", m.__name__, N, dose, x, "moyenne", ar(np.mean(x["vues"])))
    for N, coupe in ((9, 1), (12, 0.8)):  # effacer après coup les valeurs négatives de l’image filtrée
        a, b = duel(N, 16000, (lambda y: filtree(y, coupe), lambda y: np.maximum(filtree(y, coupe), 0)))
        dire("négatifs effacés", N, resume(a), resume(b), "pièces changées", int(np.sum(a != b)))
    a, b = duel(12, 16000, (filtree, lambda y: iterative(y, 0.1)))
    dire("duel, 12 angles, γ = 0,1", resume(a), resume(b), apparier(a, b))
    B = lot(6, 400, BULLE)
    rates = {k + 1: (c["vues"], c["fausses"]) for k in range(1, 39) if not (c := essai(B, {"panne": lambda y: incidents.morte(y, k, True)}))["ok"]}
    dire("cases réparées qui échouent (rang de 1 à 40), sur 38 :", rates)
    # Entre deux nombres du plan : où est la marche ?
    for N in range(8, 17):
        r = np.random.default_rng([2026, 300, N])
        te, sa, bu = (ombres(P, N) for P in (lot(101, 2000), lot(102, 1000), lot(103, 1000, BULLE)))
        for dose in (16000, 20000):
            ct, cs, cb = (creux(filtree(compter(p, dose, r))) for p in (te, sa, bu))
            s = [seuil(ct[i:i + 200]) for i in range(0, 2000, 200)]
            dire("marche", N, dose, "vues %", ar(np.mean([100 * np.mean(cb > v) for v in s])), "fausses %", ar(np.mean([100 * np.mean(cs > v) for v in s])))
    for coupe in (2, 1, 0.8, 0.6):  # autre filtre : 9 angles ne passent jamais
        import plan as p
        v = p.plan(coupe)
        dire("coupe", coupe, {N: [v[N, d] for d in DOSES] for N in (9, 12, 18)})
    # Réglages choisis sur les témoins (lot 1) et 200 bulles témoins (lot 4).
    for N, dose in ((6, 20000), (9, 12000), (9, 16000), (12, 12000), (12, 16000)):
        y = np.concatenate([compter(ombres(P, N), dose, np.random.default_rng([2026, N, dose, 5 + i])) for i, P in enumerate((lot(1, 200), lot(4, 200, BULLE)))])
        V = verite(lot(4, 200, BULLE))
        for nom, X in (
            *((f"filtree {c}", filtree(y, c)) for c in (2, 1, 0.8, 0.6)), *((f"carres {b}", iterative(y, 0, b)) for b in (1.5, 3, 4.5, 6)),
            *((f"tv {g}", iterative(y, g)) for g in (0.03, 0.05, 0.07, 0.1, 0.2)), ("tv 0.07, 200 tours", iterative(y, 0.07, tours=200)),
        ):
            c = creux(X)
            dire(N, dose, nom, "vues", int(np.sum(c[200:] > seuil(c[:200]))), "erreur", ar(erreur(X[200:], V)))


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as T:
        lourds = {"beau": T.submit(beau), "crime": T.submit(crime)}
        lignes = [T.submit(plan, N) for N in NOMBRES]
        inc = {c: T.submit(essai, *e[1:]) for c, e in zip(CAS, incidents.essais(), strict=True)}
        dix = {d: T.submit(dix_lots, 12, 1000 * d) for d in (12, 16, 20)}
        sortie = {"cartes": cartes(), "controles": controles(), "simulateur": simulateur(), "plan": dict(f.result() for f in lignes)}
        sortie |= {k: f.result() for k, f in lourds.items()}
        sortie |= {"incidents": {c: f.result() for c, f in inc.items()}, "dix_lots": {d: f.result() for d, f in dix.items()}}
        sortie |= {"chaque_jour": chaque_jour(sortie["incidents"]["lampe"]), "ensemble": ensemble(sortie["incidents"]["normal"])}
    if "--complet" in sys.argv:
        complet()
    print(json.dumps(sortie, ensure_ascii=False))
