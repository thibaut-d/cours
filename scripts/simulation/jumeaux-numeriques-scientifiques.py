# Nombres de la leçon « Jumeaux numériques ». Sortie : JSON, comparé au caractère près par verifier-code.
# Pièce à une masse : C = 400 Wh/K (1,44 MJ/K), pertes G (W/K), radiateur 0 à 1 200 W, pas d’une heure, passage exact. Tout est fabriqué.
# Année : 212 jours de chauffe, 5 °C dehors en moyenne, puis 153 jours fenêtres ouvertes, sans relevé utile.
# Usage : relancer le chauffage la nuit pour avoir 20 °C à 7 h, à 0,5 °C près.
import json
import math
import os
import pathlib
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np

C, PLEIN, SAISON, ETE, AN = 400.0, 1200.0, 212, 153, 365
SW, SV = 0.1, 0.2  # écarts types : secousse d’une heure, thermomètre (°C)


def arrondi(v, d=2):
    if isinstance(v, (list, tuple, np.ndarray)):
        return [arrondi(w, d) for w in v]
    return round(float(v) + 1e-9, d) + 0.0  # 1e-9 : une moyenne qui tombe pile sur …5 s’arrondit partout pareil


def pas(T, G, q, Te):
    return Te + q / G + (T - Te - q / G) * np.exp(-G / C)


def prevoir(T, G, q, Te):
    """Température prévue, reste d’une heure à l’autre, pente selon G ; une seule exponentielle."""
    a, eq = np.exp(-G / C), Te + q / G
    return eq + (T - eq) * a, a, -q / G**2 * (1 - a) - (T - eq) * a / C


def nuit_perdue(G, r, Te, perte):
    """Air à 7 h, nuit type, avec une perte constante (W) que le modèle ignore."""
    b0, b1 = Te - perte / G, Te + (PLEIN - perte) / G
    T = b0 + (20 - b0) * math.exp(-(9 - r) * G / C)
    return b1 + (T - b1) * math.exp(-r * G / C)


def pente_G(T, G, q, Te):
    a = np.exp(-G / C)
    return -q / G**2 * (1 - a) - (T - Te - q / G) * a / C


def relance(G, T, Te):
    """Heures de chauffe à fond, avant 7 h, pour finir à 20 °C ; chauffage coupé à 22 h."""
    b = PLEIN / G
    return np.clip(-C / G * np.log(np.maximum((Te + b + (T - Te) * np.exp(-9 * G / C) - 20) / b, 1e-9)), 0, 9)


def arrivee(G, r):
    """Air à 7 h, nuit type : 20 °C à 22 h, 5 °C dehors, r heures à fond."""
    b = PLEIN / G
    return 5 + b + 15 * np.exp(-9 * G / C) - b * np.exp(-r * G / C)


def ecart7(cru, vrai):
    return arrivee(vrai, relance(cru, 20.0, 5.0)) - 20


def racine(f, a, b):
    for _ in range(80):
        m = (a + b) / 2
        a, b = (m, b) if (f(m) > 0) == (f(a) > 0) else (a, m)
    return a


def meteo(rng, jours, n):
    e, x = rng.standard_normal((jours, n)), np.empty((jours, n))
    x[0] = e[0]
    for i in range(1, jours):
        x[i] = 0.8 * x[i - 1] + 0.6 * e[i]
    return np.clip(5 + 3 * x, -5, 12)


# --- Le même monde pour le duel et pour l’alarme : une chaleur ignorée, 60 W d’écart type, dure toute la journée.
# Les réglages et les seuils sont choisis à part, sur d’autres tirages : « <ce fichier> regler » écrit REGLAGES ; ici, on les juge.
REGLAGES = pathlib.Path(__file__).with_name("jumeaux-numeriques-scientifiques-reglages.json") if "__file__" in globals() else pathlib.Path("scripts/simulation/jumeaux-numeriques-scientifiques-reglages.json")
CHALEUR = 60.0
HISTOIRES = ("stable", "lent", "rapide", "choc")
# Dix réglages par méthode. Bilan : (jours gardés, poids du printemps en jours, jours entre deux corrections).
ESSAIS = {
    "annuel": [(w,) for w in (7, 10, 14, 20, 25, 30, 40, 50, 60, 90)],
    "bilan": [(w, m, 1) for w in (20, 30) for m in (0, 3, 5, 10, 20)],
    "filtre": [(q,) for q in (0.01, 0.015, 0.02, 0.03, 0.04, 0.05, 0.07, 0.1, 0.15, 0.2)],
}


def duel(methodes, n, graine, ans=3):
    """Matins faux par hiver (méthode, histoire, maison), erreurs et doutes du premier filtre. Les filtres viennent en dernier."""
    rng, J = np.random.default_rng(graine), ans * SAISON
    jours = np.concatenate([a * AN + np.arange(SAISON) for a in range(ans)])[:, None].astype(float)
    choc = rng.integers(30, 170, n)
    Gv = np.stack([0 * jours + 40 + 0 * choc, 40 + 2 * jours / AN + 0 * choc, 40 + 8 * jours / AN + 0 * choc, 40 + 6.0 * (jours >= choc)], 1)[:, None]
    Te = meteo(rng, J, 4 * n).reshape(J, 1, 4, n)
    gain = CHALEUR * rng.standard_normal((J, 1, 4, n))
    M = len(methodes)
    f = [m[0] for m in methodes].index("filtre")
    sh, sf = (M, 4, n), (M - f, 4, n)
    qG = np.array([m[1] ** 2 / 24 for m in methodes[f:]])[:, None, None]
    T, z, Ge = np.full(sh, 20.0), np.full(sh, 20.0), np.full(sh, 40.0)
    That, p11, p12, p22 = np.full(sf, 20.0), np.full(sf, 0.01), np.zeros(sf), np.full(sf, 0.09)
    cru, doute = np.empty((J, *sh)), np.empty((J, 4, n))
    chauffe, ecarts, debut = np.empty((J, *sh)), np.empty((J, *sh)), np.empty((J, *sh))
    printemps = Ge.copy()
    for j in range(J):
        s = j % SAISON
        if j and s == 0:  # l’été est passé : le doute a grandi, la pièce repart à 20 °C
            p22 = p22 + qG * 24 * ETE
            T, z, That, p11, p12 = np.full(sh, 20.0), np.full(sh, 20.0), np.full(sf, 20.0), np.full(sf, 0.01), np.zeros(sf)
            printemps = Ge.copy()
        cru[j], doute[j], debut[j] = Ge, np.sqrt(p22[0]), z
        te, r, somme, dj, av = Te[j], relance(Ge, z, Te[j]), 0.0, 0.0, np.exp(-Gv[j] / C)
        for h in range(24):
            q = PLEIN * np.clip(r - (8 - h), 0, 1) if h < 9 else np.clip(Ge * (20 - te) + 200 * (20 - z), 0, PLEIN)
            eq = te + (q + gain[j]) / Gv[j]
            T = eq + (T - eq) * av + SW * rng.standard_normal((4, n))
            z = T + SV * rng.standard_normal((4, n))
            Tp, a, d = prevoir(That, Ge[f:], q[f:], te)
            P11, P12, P22 = a * a * p11 + 2 * a * d * p12 + d * d * p22 + SW**2, a * p12 + d * p22, p22 + qG
            k1, k2, nu = P11 / (P11 + SV**2), P12 / (P11 + SV**2), z[f:] - Tp
            That = Tp + k1 * nu
            Ge[f:] += k2 * nu
            p11, p12, p22 = (1 - k1) * P11, (1 - k1) * P12, P22 - k2 * P12
            somme, dj = somme + q, dj + z - te
        chauffe[j], ecarts[j] = somme, dj
        for k, (nom, W, *reste) in enumerate(methodes[:f]):
            w, m, tous = min(W, s + 1), 0, 1
            if nom == "annuel" and s + 1 != W:
                continue
            if nom == "bilan":
                m, tous = (reste[0] if s + 1 < W else 0), reste[1]
                if (s + 1) % tous or (s == 0 and m == 0):
                    continue
            i = j + 1 - w
            haut, bas = chauffe[i : j + 1, k].sum(0) - C * (z[k] - debut[i, k]), ecarts[i : j + 1, k].sum(0)
            Ge[k] = (haut + 360 * m * printemps[k]) / (bas + 360 * m)  # un jour type : 15 °C × 24 h
    faux = np.abs(ecart7(cru, Gv)) > 0.5
    return faux, np.abs(cru[:, f] - Gv[:, 0]), doute


def par_hiver(faux):
    return faux.mean(0) * SAISON


def juger(reg, n=100, graine=2028):
    noms = {"annuel": ("annuel", *reg["annuel"]), "bilan": ("bilan", *reg["bilan"]), "bilan_sans_memoire": ("bilan", reg["bilan"][0], 0, 1), "bilan_hebdo": ("bilan", *reg["bilan"][:2], 7), "bilan_mensuel": ("bilan", *reg["bilan"][:2], 30), "filtre": ("filtre", *reg["filtre"])}
    faux, err, doute = duel(list(noms.values()), n, graine)
    par, sortie = par_hiver(faux), {}
    for k, nom in enumerate(noms):
        b = par[k]
        sortie[nom] = {"matins": dict(zip(HISTOIRES, arrondi(b.mean(1), 1))), "moyenne": arrondi(b.mean(), 1), "pire_maison": dict(zip(HISTOIRES, arrondi(b.max(1), 0))), "maisons_sans_erreur_pour_cent": dict(zip(HISTOIRES, arrondi(100 * (b == 0).mean(1), 0)))}
    paires = lambda a, b: {h: {"moyenne": arrondi(d.mean(), 1), "marge95": arrondi(1.96 * d.std(ddof=1) / math.sqrt(n), 1)} for h, d in zip(HISTOIRES, par[list(noms).index(a)] - par[list(noms).index(b)])}
    sortie["bilan_moins_filtre"], sortie["annuel_moins_filtre"], sortie["annuel_moins_bilan"] = paires("bilan", "filtre"), paires("annuel", "filtre"), paires("annuel", "bilan")
    g, ff = reg["facteur"], faux[:, -1]
    perime = 1.96 * g * doute > 3
    sortie["bande"] = {"couverture": arrondi((err <= 1.96 * doute).mean()), "facteur": g, "couverture_elargie": arrondi((err <= 1.96 * g * doute).mean()), "marge_hiver": arrondi(1.96 * doute[150].mean(), 1), "marge_elargie_hiver": arrondi(1.96 * g * doute[150].mean(), 1), "marge_elargie_octobre": arrondi(1.96 * g * doute[SAISON].mean(), 1),
                       "matins_perimes": arrondi(perime.mean() * SAISON, 1), "faux_et_valide": dict(zip(HISTOIRES, arrondi((ff & ~perime).mean((0, 2)) * SAISON, 1)))}
    return sortie


# --- Détection : un hiver ; un filtre qui apprend G et un gardien dont G reste à 40 reçoivent les mêmes relevés.
def cusum(x, k=0.5):
    haut, bas, o = np.zeros(x.shape[1:]), np.zeros(x.shape[1:]), np.empty_like(x)
    for j in range(len(x)):
        haut, bas = np.maximum(0, haut + x[j] - k), np.maximum(0, bas - x[j] - k)
        o[j] = np.maximum(haut, bas)
    return o


def moyenne14(x):
    c, o = np.concatenate([np.zeros((1, *x.shape[1:])), np.cumsum(x, 0)]), np.zeros_like(x)
    o[13:] = np.abs(c[14:] - c[:-14]) / math.sqrt(14)
    return o


CAS = [("sain", 0, 0), ("vieux", 8, 0), ("vieux", 2, 0), ("choc", 6, 60), ("capteur", 0.005, 0)]
TESTS = (("cusum", cusum), ("moyenne14", moyenne14))


def hivers(cas, n, graine, oubli):
    """cas : (nom, taille, début, chaleur ignorée). Rend les innovations moyennes du jour (filtre, gardien), G cru, l’air à 7 h et la couverture."""
    rng, m = np.random.default_rng(graine), len(cas)
    sh = (m, n)
    Te = meteo(rng, SAISON, m * n).reshape(SAISON, m, n)
    T, z, Ge, Th, Tg = (np.full(sh, v) for v in (20.0, 20.0, 40.0, 20.0, 20.0))
    p11, p12, p22, pg = np.full(sh, 0.01), np.zeros(sh), np.full(sh, 0.09), 0.01
    nus, G_cru, air7, couvre = np.empty((2, SAISON, *sh)), np.empty((SAISON, *sh)), np.empty((SAISON, *sh)), np.empty((SAISON, *sh))
    vrai, biais = np.full((SAISON, m, 1), 40.0), np.zeros((SAISON, m, 1))
    gain = np.array([c[3] for c in cas])[:, None] * rng.standard_normal((SAISON, *sh))
    for i, (nom, taille, debut, _) in enumerate(cas):
        t = np.maximum(0, np.arange(SAISON) - debut)
        if nom == "vieux":
            vrai[:, i, 0] += taille * t / AN
        if nom == "choc":
            vrai[debut:, i, 0] += taille
        if nom == "capteur":
            biais[:, i, 0] = taille * t
    ag = math.exp(-40 / C)
    for j in range(SAISON):
        te, r, s, av = Te[j], relance(Ge, z, Te[j]), [0.0, 0.0], np.exp(-vrai[j] / C)
        for h in range(24):
            q = PLEIN * np.clip(r - (8 - h), 0, 1) if h < 9 else np.clip(Ge * (20 - te) + 200 * (20 - z), 0, PLEIN)
            eq = te + (q + gain[j]) / vrai[j]
            T = eq + (T - eq) * av + SW * rng.standard_normal(sh)
            z = T + biais[j] + SV * rng.standard_normal(sh)
            if h == 8:
                air7[j] = T
            Tp, a, d = prevoir(Th, Ge, q, te)
            P11, P12, P22 = a * a * p11 + 2 * a * d * p12 + d * d * p22 + SW**2, a * p12 + d * p22, p22 + oubli**2 / 24
            S, nu = P11 + SV**2, z - Tp
            Th, Ge = Tp + P11 / S * nu, Ge + P12 / S * nu
            p11, p12, p22 = P11 * (1 - P11 / S), P12 * (1 - P11 / S), P22 - P12**2 / S
            pa, eg = ag * ag * pg + SW**2, te + q / 40
            Sg, ng = pa + SV**2, z - eg - (Tg - eg) * ag
            Tg, pg = z - ng * (1 - pa / Sg), pa * (1 - pa / Sg)
            s = [s[0] + nu / np.sqrt(S), s[1] + ng / math.sqrt(Sg)]
        nus[0, j], nus[1, j], G_cru[j] = s[0] / math.sqrt(24), s[1] / math.sqrt(24), Ge
        couvre[j] = np.abs(Ge - vrai[j]) <= 1.96 * np.sqrt(p22)
    return nus, G_cru, air7, couvre


def seuils(oubli, n=1000, graine=2027):
    """Écart type des innovations du jour et seuil dépassé par 5 % de mille hivers sains, sans puis avec la chaleur ignorée."""
    nus = hivers([("sain", 0, 0, 0.0), ("sain", 0, 0, CHALEUR)], n, graine, oubli)[0]
    sortie = {}
    for i, monde in enumerate(("vide", "habite")):
        for w, qui in enumerate(("filtre", "gardien")):
            sd = round(float(nus[w, :, i].std()), 2)
            sortie[f"{monde} {qui}"] = {"ecart_type": sd, **{nom: math.ceil(float(np.quantile(f(nus[w, :, i] / sd).max(0), 0.95)) * 10) / 10 for nom, f in TESTS}}
    return sortie


def detection(reg, n=300, graine=2029):
    cas = [(*c, ch) for ch in (0.0, CHALEUR) for c in CAS]
    nus, G_cru, air7, couvre = hivers(cas, n, graine, reg["filtre"][0])
    sortie, bas = {}, len(CAS)
    for m, monde in enumerate(("vide", "habite")):
        for w, qui in enumerate(("filtre", "gardien")):
            r = reg["seuils"][f"{monde} {qui}"]
            for nom, f in TESTS:
                o, res = f(nus[w, :, m * bas : (m + 1) * bas] / r["ecart_type"]), {"seuil": r[nom]}
                for i, (c, taille, debut) in enumerate(CAS):
                    sonne = o[:, i] > r[nom]
                    sonne[:debut] = False
                    vu = sonne.any(0)
                    delai = np.sort(np.where(vu, sonne.argmax(0) - debut, 999))
                    res[f"{c} {taille}"] = {"sonne_pour_cent": arrondi(100 * vu.mean(), 1), "median": int(delai[n // 2]), "neuf_sur_dix": int(delai[math.ceil(0.9 * n) - 1])}
                sortie[f"{monde} {qui} {nom}"] = res
    hab, jours = bas + 4, [59, 110, 160, 211]
    r = reg["seuils"]
    sortie["seuil_vide_maison_habitee_pour_cent"] = arrondi(100 * (cusum(nus[1, :, bas] / r["vide gardien"]["ecart_type"]) > r["vide gardien"]["cusum"]).any(0).mean(), 1)
    sortie["capteur"] = {"jours": jours, "G_cru": arrondi([G_cru[a - 6 : a + 1, hab].mean() for a in jours], 1), "air_7h": arrondi([air7[a - 6 : a + 1, hab].mean() for a in jours], 1)}
    sortie["couverture"] = {"vide": arrondi(couvre[30:, 0].mean()), "habite": arrondi(couvre[30:, bas].mean())}
    sortie["innovation_ecart_type"] = {q: arrondi(r[q]["ecart_type"], 1) for q in r}
    # Dessins : le premier hiver de chaque cas, non choisi.
    c = lambda i: cusum(nus[1, :, i] / r["habite gardien"]["ecart_type"])
    sortie["dessin"] = {"G_cru_capteur": arrondi(G_cru[:, hab].mean(1)[::7], 1), "gardien_vieux": arrondi(c(bas + 1)[::4, 0], 1), "gardien_sain": arrondi(c(bas)[::4, 0], 1)}
    return sortie


def regler():
    sortie, essais = {}, {}
    methodes = [(nom, *r) for nom in ESSAIS for r in ESSAIS[nom]]
    faux, _, _ = duel(methodes, 60, 2026)
    notes = par_hiver(faux).mean((1, 2))
    for nom in ESSAIS:
        ks = [k for k, m in enumerate(methodes) if m[0] == nom]
        essais[nom] = arrondi(notes[ks], 2)
        sortie[nom] = list(ESSAIS[nom][int(np.argmin(notes[ks]))])
    _, err, doute = duel([("filtre", *sortie["filtre"])], 60, 2026)
    sortie["facteur"] = math.ceil(np.quantile(err / (1.96 * doute), 0.95) * 2) / 2
    sortie["seuils"], sortie["essais"] = seuils(sortie["filtre"][0]), essais
    REGLAGES.write_text(json.dumps(sortie, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n")


# --- Décider : refaire l’isolation, attendre, ou payer un diagnostic. Coûts inventés. 0,9 W/K : marge élargie en hiver ÷ 1,96.
KWH = 15 * 24 * SAISON / 1000  # par W/K et par saison
PRIX, TRAVAUX, ANS, DIAG, RESTE = 0.20, 2000.0, 10, 150.0, 1.5


def cloche(x):
    return math.exp(-x * x / 2) / math.sqrt(2 * math.pi), 0.5 * (1 + math.erf(x / math.sqrt(2)))


def decision(G, u):
    """Gains moyens (€) contre « attendre » : refaire tout de suite, ou diagnostic puis choix. Le diagnostic laisse un écart type de 1,5 W/K."""
    par = KWH * PRIX * ANS
    m = (G - 40) * par - TRAVAUX
    s = par * math.sqrt(max(0.0, u * u - RESTE**2))
    f, F = cloche(m / s) if s else (0.0, float(m > 0))
    return {"u": round(u, 1), "refaire": arrondi(m, 0), "diagnostic": arrondi((m * F + s * f if s else max(m, 0)) - DIAG, 0), "risque_pour_cent": arrondi(100 * (1 - cloche(m / (par * u))[1]), 0)}


# --- Simulateur : sans bruit, 5 °C dehors tout l’hiver ; filtre réglé à 0,1 W/K par racine de jour.
def simulateur(ecart, v, jours=577):
    T = Th = 20.0
    G, p11, p12, p22, Q = 40.0, 0.01, 0.0, 0.09, 0.1**2 / 24
    premier, faux, cru = None, 0, []
    for j in range(jours):
        vrai, s = 40 + v * j / AN, j % AN
        if s >= SAISON:
            p22, p11, p12, T, Th = p22 + 24 * Q, 0.01, 0.0, 20.0, 20.0
            cru.append(G)
            continue
        if abs(ecart7(G, vrai)) > 0.5:
            faux, premier = faux + 1, j if premier is None else premier
        r, reste = float(relance(G, T, 5.0)), math.exp(-vrai / C)
        for h in range(24):
            q = PLEIN * min(1, max(0, r - (8 - h))) if h < 9 else min(PLEIN, max(0, G * 15 + 200 * (20 - T)))
            T = 5 + q / vrai + (T - 5 - q / vrai) * reste
            a, eq = math.exp(-G / C), 5 + q / G
            Tp, d = eq + (Th - eq) * a, -q / G**2 * (1 - a) - (Th - eq) * a / C
            P11, P12, P22 = a * a * p11 + 2 * a * d * p12 + d * d * p22 + SW**2, a * p12 + d * p22, p22 + Q
            if ecart and (s * 24 + h + 1) % (24 * ecart) == 0:
                S, nu = P11 + SV**2, T - Tp
                Th, G = Tp + P11 / S * nu, G + P12 / S * nu
                p11, p12, p22 = P11 * (1 - P11 / S), P12 * (1 - P11 / S), P22 - P12**2 / S
            else:
                Th, p11, p12, p22 = Tp, P11, P12, P22
        cru.append(G)
    return {"ecart": ecart, "vieillit": v, "premier": premier, "faux": faux, "fin_hiver_1": arrondi(cru[211], 2), "fin": arrondi(cru[-1], 2)}


def matins_figes(ans=3):
    """Ne rien faire : G reste à 40. Calcul direct, sans tirage, sauf le jour du saut (de 30 à 169, tous égaux)."""
    j = np.concatenate([a * AN + np.arange(SAISON) for a in range(ans)]).astype(float)
    f = lambda v: float((np.abs(ecart7(40.0, v)) > 0.5).sum())
    return arrondi([0.0, f(40 + 2 * j / AN) / ans, f(40 + 8 * j / AN) / ans, sum(f(40 + 6.0 * (j >= c)) for c in range(30, 170)) / 140 / ans], 1)


def main():
    nuit = lambda n, t: {"pour_300_nuits_s": arrondi(300 * t, 1), "un_an_h": arrondi(8760 * 300 * t / 3600, 1), "nom": n}
    fige = racine(lambda g: ecart7(40.0, g) + 0.5, 40, 60)
    reg = json.loads(REGLAGES.read_text(encoding="utf8"))
    r1 = {te: float(relance(40.0, 20.0, te)) + 1 for te in (5.0, -5.0)}
    sortie = {
        "usage": {"relance_40": arrondi(relance(40.0, 20.0, 5.0)), "relance_44": arrondi(relance(44.0, 20.0, 5.0)), "ecart7": {str(g): arrondi(ecart7(40.0, float(g))) for g in (42, 43, 44, 46, 48)}, "G_limite_fige": arrondi(fige, 1), "jours_fige": {str(v): math.ceil((fige - 40) / v * AN) for v in (2, 4, 8)},
                  "erreur_limite": {str(g): arrondi(racine(lambda d: ecart7(g - d, float(g)) + 0.5, 0, 15), 1) for g in (40, 44, 48, 52)}},
        "un_pas": {"prevu": arrondi(pas(20.0, 40.0, 600.0, 5.0)), "vrai_44": arrondi(pas(20.0, 44.0, 600.0, 5.0)), "F": arrondi([math.exp(-0.1), pente_G(20.0, 40.0, 600.0, 5.0)], 3), "pente_equilibre": arrondi(pente_G(5.0, 40.0, 0.0, 5.0), 3)},
        "reglages": reg,
        "duel": {"rien": {"matins": dict(zip(HISTOIRES, matins_figes()))}, **juger(reg)},
        "detection": detection(reg),
        "secours": {f"{te:.0f}": {str(g): arrondi(nuit_perdue(float(g), r1[te], te, 0.0), 1) for g in (40, 50, 55, 60)} for te in r1},
        "perte_cachee_90W": {"G_appris": 46, **{f"{te:.0f}": arrondi(nuit_perdue(40.0, float(relance(46.0, 20.0, te)), te, 90.0), 1) for te in (5.0, -5.0)}},
        "separer": {"effet_froid_W": 40, "effet_consigne_W": 16, "nuits_froid": math.ceil(2 * (2 * CHALEUR / 40) ** 2), "nuits_consigne": math.ceil(2 * (2 * CHALEUR / 16) ** 2)},
        "decision": {"kwh": arrondi(KWH, 1), "euros_par_WK_et_an": arrondi(KWH * PRIX, 1), "seuil_G": arrondi(40 + TRAVAUX / (KWH * PRIX * ANS), 1), "cas": [decision(55.0, u) for u in (0.2, 1.8, 3.0, 4.0, 5.0, 6.3, 8.0)], "u_prevision": 0.9, "u_total": arrondi(math.sqrt(0.9**2 + (55 * 0.5 / 15) ** 2 + (90 / 15) ** 2), 1), "u_sans_capteur": arrondi(math.sqrt(0.9**2 + (90 / 15) ** 2), 1), "u_capteur": arrondi(55 * 0.5 / 15, 1), "u_chaleur": arrondi(90 / 15, 1), "bascule_u": arrondi(racine(lambda u: decision_ecart(u), 1.6, 8), 1)},
        "second_thermometre": {"ecart_type_jour": arrondi(SV * math.sqrt(2 / 24), 3), "jours_a_3_ecarts_types": math.ceil(3 * SV * math.sqrt(2 / 24) / 0.005)},
        "mur": {"P_Go": arrondi(100701**2 * 8 / 1e9, 0), "nuits": [nuit("1 mm", 15), nuit("5 mm", 0.2), nuit("7 modes", 0.003)]},
        "simulateur": [simulateur(f, v) for f in (0, 1, 7, 30) for v in (2, 4, 8)],
    }
    print(json.dumps(sortie, ensure_ascii=False, indent=1))


def decision_ecart(u):
    par = KWH * PRIX * ANS
    m, s = 15 * par - TRAVAUX, par * math.sqrt(u * u - RESTE**2)
    f, F = cloche(m / s)
    return m * F + s * f - DIAG - m


if __name__ == "__main__":
    regler() if sys.argv[1:] == ["regler"] else main()
