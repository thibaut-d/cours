# Nombres de la leçon « Optimiser un système énergétique » (projet). Sortie : JSON, comparé au caractère près par verifier-code.
# Maison, météo, tarif et batterie inventés. Pas d’une heure ; énergie en kWh, puissance en kW, prix en centimes par kWh.
# Protocole : 12 réglages par méthode, choisis sur 4 années tirées avec la graine 2026 ; bilan sur 10 autres années, graine 2027, les mêmes pour tous.
# Une année = 52 semaines tirées une à une, batterie vide au départ de chacune. Réglages retenus : dictionnaire CHOIX, refait par « --regler » (quelques minutes).
# Pour rester court, le passage normal calcule la journée et les dix années qui portent la réponse. Les essais annexes (autres années, quarts d’heure,
# soirs moins chers, autres hypothèses) sont LUS dans projet-systeme-energetique-essais.json, écrit par « --essais » (une demi-minute sur un poste calme).
# Le passage normal en refait une partie et s’arrête si un nombre diffère, ou si le moteur, les constantes ou les réglages ont changé depuis.
import hashlib
import json
import os
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from scipy.optimize import linprog

ETA, CRETE, VENTE = 0.95, 4.0, 8.0
MAISON = np.array([0.25] * 6 + [0.4, 0.7, 0.5] + [0.35] * 3 + [0.5, 0.4] + [0.3] * 4 + [0.9, 1.1, 1.0, 0.7, 0.4, 0.3])
ACHAT = np.array([15.0] * 6 + [25.0] * 12 + [40.0] * 4 + [25.0] * 2)
FIXE, PAR_KWH, VIE, CYCLES = 1000, 500, 15, 6000  # euros, euros par kWh, années, cycles complets
TAILLES = [2.5, 5.0, 7.5, 10.0]


def arrondi(v, d=2):
    if isinstance(v, (list, tuple, np.ndarray)):
        return [arrondi(w, d) for w in v]
    return round(float(v), d) + 0.0


def beau_temps(jour):
    """Puissance (kW) de 4 kWc posés à plat, 45° de latitude, au milieu de chaque heure, sans nuage, 15 % de pertes."""
    decl = np.radians(-23.44) * np.cos(2 * np.pi * (np.asarray(jour)[..., None] + 10) / 365)
    angle = np.pi / 12 * (np.arange(24) - 11.5)
    lat = np.pi / 4
    return CRETE * 0.85 * np.maximum(0, np.sin(lat) * np.sin(decl) + np.cos(lat) * np.cos(decl) * np.cos(angle))


def annuite(prix, taux, duree=VIE):
    """Somme fixe par an qui rembourse `prix` en `duree` années, intérêts compris."""
    return prix * taux / (1 - (1 + taux) ** -duree) if taux else prix / duree


def tirer(graine, annees, soleil=1.0):
    """52 semaines par année, plus un huitième jour qui ne sert qu’aux prévisions. ciel : part du beau temps, de 0,05 à 1."""
    g = np.random.default_rng(graine)
    n = 52 * annees
    jours = np.tile(np.arange(52), annees)[:, None] * 7 + np.arange(8)
    saison = -np.cos(2 * np.pi * (jours + 10) / 365)  # −1 fin décembre, 1 fin juin
    z = g.standard_normal((n, 8))
    for j in range(1, 8):
        z[:, j] = 0.5 * z[:, j - 1] + np.sqrt(0.75) * z[:, j]
    jour = np.clip(0.55 + 0.12 * saison + 0.28 * z, 0.1, 1)
    w = g.standard_normal((n, 192))
    for h in range(1, 192):
        w[:, h] = 0.8 * w[:, h - 1] + 0.6 * w[:, h]
    ciel = np.clip(np.repeat(jour, 24, 1) + 0.12 * w, 0.05, 1) * soleil
    prevu = np.repeat(np.clip(jour + 0.15 * g.standard_normal((n, 8)), 0.1, 1), 24, 1) * soleil
    base = (MAISON * (1 - 0.2 * saison)[..., None]).reshape(n, 192)
    maison = base * np.clip(np.repeat(1 + 0.15 * g.standard_normal((n, 8)), 24, 1) * (1 + 0.3 * g.standard_normal((n, 192))), 0.3, None)
    clair = beau_temps(jours % 365).reshape(n, 192)
    return dict(n=n, clair=clair, ciel=ciel, prevu=prevu, s=clair * ciel, m=maison, base=base, saison=saison)


def quarts(D, graine):
    """Les mêmes semaines, quart d’heure par quart d’heure : nuages rapides et appareils qui s’allument. Nouveau tirage, moyennes horaires voisines."""
    g = np.random.default_rng(graine)
    ciel = np.clip(np.repeat(D["ciel"], 4, 1) * (1 + 0.25 * g.standard_normal((D["n"], 768))), 0.03, 1.1)
    maison = np.repeat(D["m"], 4, 1) * np.exp(0.6 * g.standard_normal((D["n"], 768)) - 0.18)
    return {**D, "ciel4": ciel, "x4": (maison - np.repeat(D["clair"], 4, 1) * ciel) / 4}  # kWh par quart d’heure


class Plan:
    """Programme linéaire d’une seule batterie, résolu en remontant le temps. C[i] : stock jusqu’où un kWh stocké vaut au moins val[i].
    Une heure plus tôt, C devient la coupe entre 0 et B de C + A, où A dépend du tarif et de (maison − soleil). Comparé à linprog dans « controle »."""

    def __init__(self, prix, vente, fin, eta):
        self.eta = eta
        self.val = np.unique(np.round(np.r_[prix * eta, prix / eta, vente * eta, vente / eta, fin], 9))[::-1]
        rang = lambda v: int(np.argmin(abs(self.val - v)))
        self.i = [[rang(q * eta), rang(vente * eta), rang(vente / eta), rang(q / eta)] for q in prix]
        self.fin = np.arange(len(self.val)) >= rang(fin)
        self.M = np.array([[(np.arange(len(self.val)) >= j) * 1.0 for j in rangs] for rangs in self.i])

    def parts(self, net, P):
        """kWh de stock par heure : rendus à la maison, rendus au réseau, pris au soleil en trop, pris au réseau."""
        a, c = np.clip(net / self.eta, 0, P / self.eta), np.clip(-net * self.eta, 0, P * self.eta)
        return a, P / self.eta - a, c, P * self.eta - c

    def seuils(self, heures, net, P, B, tout=False):
        x = np.stack(np.broadcast_arrays(*self.parts(net, P[:, None])), -1)  # (n, q, 4)
        A = np.matmul(x.transpose(1, 0, 2), self.M[heures % 24]) - (P * self.eta)[None, :, None]
        C, haut = np.where(self.fin, B[:, None], 0.0), B[:, None]
        suite = [C.copy()]
        for i in range(len(heures) - 1, 0, -1):
            C = np.add(C, A[i], out=None if tout else C)
            np.maximum(C, 0, out=C)
            np.minimum(C, haut, out=C)
            if tout:
                suite.append(C)
        return suite[::-1] if tout else C

    def geste(self, C, h, net, P, E):
        """Hausse du stock la moins chère ; à égalité, la batterie bouge le moins possible."""
        maison, reseau, soleil, achat = self.i[h % 24]
        a, v, c, g = self.parts(net, P)
        avant = lambda i: C[:, i - 1] if i else np.zeros(len(E))
        plus = np.clip(avant(soleil) - E, 0, c)
        plus = plus + np.where(plus >= c - 1e-12, np.clip(avant(achat) - E - plus, 0, g), 0)
        moins = np.clip(E - C[:, maison], 0, a)
        moins = moins + np.where(moins >= a - 1e-12, np.clip(E - moins - C[:, reseau], 0, v), 0)
        return plus - moins


def simule(D, B, mode, prix=ACHAT, vente=VENTE, eta=ETA, N=24, fin=16.0, foi=1.0, ete=0.0, hiver=1.0, garde=1.0, haut=1.0, part=1.0, fige=False):
    n, H = D["n"], np.arange(192)
    B = np.full(n, float(B))
    K = 4 if "x4" in D else 1  # décisions par heure
    X = D["x4"] if K == 4 else D["m"] - D["s"]
    P, E = B / 2, np.zeros(n)
    plan = Plan(prix, vente, 0.0 if mode == "parfait" else fin, eta)
    if mode == "parfait":
        tous = plan.seuils(np.repeat(H[:168], K), X[:, : 168 * K], P / K, B, True)
    prevu, somme, prises = np.clip(D["prevu"] * foi, 0.05, 1), np.zeros((4, n)), np.zeros((2, n))
    for t in range(168):
        h = t % 24
        if h == 0 and mode == "regle":
            niveau = np.where(D["saison"][:, t // 24] > 0, ete, hiver) * B
        if h == 0 and mode == "regle_meteo":
            j = slice(t, t + 24)
            niveau = np.clip(haut * B - part * eta * np.maximum(D["clair"][:, j] * D["prevu"][:, j] - D["base"][:, j], 0).sum(1), 0, B)  # jamais sous zéro, jamais plus que la taille
        if mode == "glissant" or mode == "veille" and h == 0:
            q = np.arange(t, min(192, t + N))
            ciel = prevu[:, q]
            # ce que le contrôleur lit : l’heure en cours si K = 1, le dernier quart d’heure passé si K = 4
            lu = D["ciel"][:, t] if K == 1 and not fige else D["ciel4"][:, max(4 * t - 1, 0)] if K == 4 else D["ciel"][:, max(t - 1, 0)]
            if mode == "glissant" and D["clair"][:, t if K == 1 and not fige else max(t - 1, 0)].min() > 0.05:
                ciel = np.clip(ciel + (lu - prevu[:, t])[:, None] * 0.8 ** (q - t), 0.05, 1)
            attendu = D["base"][:, q] - D["clair"][:, q] * ciel
            C = plan.seuils(q, attendu, P, B, mode == "veille")
            if mode == "veille":
                programme, e = [], E
                for i in range(24):
                    programme.append(plan.geste(C[i], i, attendu[:, i], P, e))
                    e = np.clip(e + programme[-1], 0, B)
            if fige:
                ordre = plan.geste(C, h, attendu[:, 0], P, E) / K
        for k in range(K):
            x, Q = X[:, t * K + k], P / K
            d = simple = np.where(x < 0, np.minimum(-x, Q) * eta, -np.minimum(x, Q) / eta)  # autoconsommation
            if mode == "sans":
                d = np.zeros(n)
            elif mode == "parfait":
                d = plan.geste(tous[t * K + k], h, x, Q, E)
            elif mode == "veille":
                d = programme[h] / K
            elif mode == "glissant":
                d = ordre if fige else plan.geste(C, h, x, Q, E)
            elif mode != "auto" and h < 6:
                d = np.clip(niveau - E, 0, Q * eta)
            elif mode != "auto" and h < 18:
                d = np.where(x < 0, simple, np.maximum(simple, -np.maximum(E - garde * B, 0)))
            d = np.clip(d, -E, B - E)
            r = x + np.where(d > 0, d / eta, d * eta)
            a, v = np.maximum(r, 0), np.maximum(-r, 0)
            E = np.clip(E + d, 0, B)
            prises[0 if h < 6 else 1] += np.maximum(d, 0) / eta  # charge de nuit, charge de jour
            somme += np.stack([(prix[h] * a - vente * v) / 100, a, v, np.maximum(-d, 0)])
    return {**dict(zip(("facture", "achat", "vente", "rendu"), somme.reshape(4, -1, 52).sum(2))), "prises": prises}


GRILLES = {
    "regle": [dict(ete=a, hiver=b, garde=c) for a in (0.0, 0.5) for b in (0.75, 1.0) for c in (0.0, 0.5, 1.0)],
    "regle_meteo": [dict(haut=a, part=b, garde=c) for a in (0.75, 1.0) for b in (0.75, 1.0) for c in (0.0, 0.5, 1.0)],
    "veille": [dict(N=a, fin=b, foi=c) for a in (24, 48) for b in (10.0, 16.0) for c in (0.6, 0.8, 1.0)],
    "glissant": [dict(N=a, fin=b, foi=c) for a in (12, 24) for b in (10.0, 16.0) for c in (0.6, 0.8, 1.0)],
}
PLAT = np.full(24, 25.0)
CAS = {"base": {}, "vente 14": dict(vente=14.0), "rendement 85 %": dict(eta=0.92), "soleil −20 %": dict(soleil=0.8), "capacité 80 %": dict(use=0.8)}
CHOIX = json.loads(open(__file__.replace(".py", "-reglages.json"), encoding="utf8").read()) if "--regler" not in sys.argv else {}


def essai(D, B, mode, cas, reglage):
    k = {c: v for c, v in cas.items() if c not in ("soleil", "use")}
    return simule(D, B * cas.get("use", 1.0), mode, **k, **reglage)


def regler():
    sortie = {}
    for nom, cas in CAS.items():
        R = tirer(2026, 4, cas.get("soleil", 1.0))
        for B in TAILLES if nom == "base" else TAILLES[:3]:
            for mode in GRILLES if nom == "base" and B == 5 else ("regle_meteo", "glissant") if nom == "base" else ("glissant",):
                notes = [essai(R, B, mode, cas, k)["facture"].mean() for k in GRILLES[mode]]
                sortie[f"{nom}|{B}|{mode}"] = GRILLES[mode][int(np.argmin(notes))]
                print(nom, B, mode, np.round(np.sort(notes), 1)[[0, 1, -1]], sortie[f"{nom}|{B}|{mode}"], file=sys.stderr, flush=True)
    open(__file__.replace(".py", "-reglages.json"), "w", encoding="utf8", newline="\n").write(json.dumps(sortie, indent=1, ensure_ascii=False) + "\n")


# --- une journée, par linprog ---
def journee(s, m, prix=ACHAT, vente=VENTE, B=3.0, P=None, eta=ETA, depart=0.0):
    """Inconnues, heure par heure : achat, vente, charge, décharge, stock en fin d’heure."""
    n, P = len(s), B / 2 if P is None else P
    I, Z = np.eye(n), np.zeros((n, n))
    egal = np.block([[I, -I, -I, I, Z], [Z, Z, -eta * I, I / eta, I - np.eye(n, k=-1)]])
    return linprog(np.r_[prix, -np.broadcast_to(vente, n), np.zeros(3 * n)], A_eq=egal, b_eq=np.r_[m - s, depart, np.zeros(n - 1)], bounds=[(0, None)] * (2 * n) + [(0, P)] * (2 * n) + [(0, B)] * n)


def suivre(s, m, B, geste):
    """Joue une journée ; geste(t, E, net) rend la hausse de stock voulue."""
    E, cout, trace = 0.0, 0.0, []
    for t in range(24):
        d = min(max(geste(t, E, m[t] - s[t]), -E, -B / 2 / ETA), B - E, B / 2 * ETA)
        r = m[t] - s[t] + (d / ETA if d > 0 else d * ETA)
        E, cout = E + d, cout + ACHAT[t] * max(r, 0) - VENTE * max(-r, 0)
        trace.append(E)
    return cout, trace


def planifier(s, m, B, depart=0.0, t=0, tout=False):
    p, b = Plan(ACHAT, VENTE, 0.0, ETA), np.array([float(B)])
    return p, p.seuils(np.arange(t, 24), (m - s)[None, t:], b / 2, b, tout)


def bilan(f, B, mode, ref, vie=VIE, prix=PAR_KWH):
    cycles = f["rendu"].mean() / B
    duree = min(vie, CYCLES / cycles)
    gain = ref - f["facture"]
    an = (FIXE + prix * B) / duree
    return {"B": B, "mode": mode, "facture": arrondi(f["facture"].mean(), 0), "achat_par_an": arrondi(an, 0), "total": arrondi(f["facture"].mean() + an, 0), "net": arrondi(gain.mean() - an, 0), "annees": int((gain > an).sum()),
            "cycles": arrondi(cycles, 0), "duree": arrondi(duree, 1), "seuil": arrondi(((gain.mean() - 30) * duree - FIXE) / B, 0)}


def choix(D, modes=("auto", "regle_meteo", "glissant"), tailles=TAILLES[:3]):
    """Gain net de chaque taille avec chaque pilote, sur les années D : moyenne, extrêmes, années gagnées."""
    ref = simule(D, 0.0, "sans")["facture"]
    sortie = {}
    for B in tailles:
        for mode in modes:
            f = simule(D, B, mode, **CHOIX.get(f"base|{B}|{mode}", {}))
            b, an = bilan(f, B, mode, ref), (FIXE + PAR_KWH * B) / VIE
            sortie[f"{mode} {B}"] = {"net": b["net"], "min": arrondi((ref - f["facture"] - an).min(), 0), "max": arrondi((ref - f["facture"] - an).max(), 0), "annees": b["annees"]}
    return sortie


def annees_variees():
    """Dix années neuves, puis les mêmes avec un soleil et une consommation multipliés par un facteur propre à l’année, inconnu des pilotes."""
    V, g = tirer(2030, 10), np.random.default_rng(2031)
    f_soleil, f_maison = (np.repeat(1 + e * g.standard_normal(10), 52)[:, None] for e in (0.08, 0.15))
    return V, {**V, "s": V["s"] * f_soleil, "ciel": V["ciel"] * f_soleil, "m": V["m"] * f_maison}


def autre_cas(nom, tailles):
    """Une hypothèse changée, 4 années, réglages refaits pour elle."""
    cas = CAS[nom]
    D = tirer(2027, 4, cas.get("soleil", 1.0))
    ref = essai(D, 0.0, "sans", cas, {})["facture"]
    return {"sans": arrondi(ref.mean(), 0), "tailles": [bilan(essai(D, B, "glissant", cas, CHOIX[f"{nom}|{B}|glissant"]), B, "glissant", ref) for B in tailles]}


def par_quarts(essais):
    """Pas plus fin : quart d’heure, 4 années ; réglages inchangés. essais : couples (pilote, taille) ; « fige » garde la puissance une heure."""
    Q = quarts(tirer(2027, 4), 2028)
    ref = simule(Q, 0.0, "sans")["facture"]
    sortie = {"sans": arrondi(ref.mean(), 0)}
    for mode, B in essais:
        pilote = "glissant" if mode == "fige" else mode
        b = bilan(simule(Q, B, pilote, fige=mode == "fige", **CHOIX.get(f"base|{B}|{pilote}", {})), B, mode, ref)
        sortie[f"{mode} {B}"] = {c: b[c] for c in ("facture", "total", "net")}
    return sortie


def soir_moins_cher(J, p, essais):
    """Prix du soir p au lieu de 40, réglages inchangés : gain net par pilote et par taille."""
    tarif = np.where(ACHAT == 40, p, ACHAT)
    ref = simule(J, 0.0, "sans", prix=tarif)["facture"]
    return {f"{mode} {B}": bilan(simule(J, B, mode, prix=tarif, **CHOIX[f"base|{B}|{mode}"]), B, mode, ref)["net"] for mode, B in essais}


def empreinte():
    """Résumé du moteur, des constantes et des réglages : change si l’un d’eux change."""
    code = open(__file__, encoding="utf8").read().replace("\r", "").split("# --- fin du moteur")[0].split("import numpy as np", 1)[1]
    return hashlib.sha256((code + json.dumps(CHOIX, sort_keys=True)).encode()).hexdigest()[:16]


ESSAIS = __file__.replace(".py", "-essais.json")
# --- fin du moteur et des essais ---


def essais_annexes():
    """Écrit les essais annexes au complet (« --essais »)."""
    J, J4, a = tirer(2027, 10), tirer(2027, 4), {"empreinte": empreinte()}
    a["cas"] = {nom: autre_cas(nom, TAILLES[:3]) for nom in list(CAS)[1:]}
    a["quart_heure"] = par_quarts([(mode, B) for B in TAILLES[:3] for mode in ("auto", "regle_meteo", "glissant")] + [("fige", 5.0), ("parfait", 5.0)])
    # les mêmes quatre années au pas d’une heure, sans à-coups
    r5, moyenne = CHOIX["base|5.0|glissant"], lambda f: arrondi(f["facture"].mean(), 0)
    a["heure_4"] = {"sans": moyenne(simule(J4, 0.0, "sans")), "glissant 5.0": moyenne(simule(J4, 5.0, "glissant", **r5)), "fige 5.0": moyenne(simule(J4, 5.0, "glissant", fige=True, **r5))}
    V, W = annees_variees()
    a["autres_annees"] = {"base": choix(J), "reglage": choix(tirer(2026, 4)), "neuves": choix(V), "variables": choix(W)}
    use = (simule(J4, 0.0, "sans")["facture"] - essai(J4, 5.0, "glissant", CAS["capacité 80 %"], CHOIX["capacité 80 %|5.0|glissant"])["facture"]).mean()
    a["cumul"] = {"usee et 3 %": arrondi(use - annuite(3500, 0.03), 0), "usee, 3 % et entretien 1 %": arrondi(use - annuite(3500, 0.03) - 35, 0)}
    a["soir"] = {str(p): soir_moins_cher(J, p, [(mode, B) for B in TAILLES[:3] for mode in ("regle_meteo", "glissant")]) for p in (35.0, 30.0)}
    open(ESSAIS, "w", encoding="utf8", newline="\n").write(json.dumps(a, ensure_ascii=False, indent=1) + "\n")


def lire_essais(J):
    """Relit les essais enregistrés et en refait une partie : les cas les plus cités, et les plus rapides de chaque série."""
    a = json.loads(open(ESSAIS, encoding="utf8").read())

    def pareil(nom, lu, refait):
        if lu != refait:
            sys.exit(f"Essai enregistré différent : {nom}\n  lu     {lu}\n  refait {refait}\nRelancer avec --essais.")

    pareil("moteur, constantes ou réglages", a.pop("empreinte"), empreinte())
    refait = par_quarts([("auto", 5.0), ("regle_meteo", 5.0), ("glissant", 5.0)])
    pareil("quarts d’heure", {k: a["quart_heure"][k] for k in refait}, refait)
    use = autre_cas("capacité 80 %", [5.0])
    pareil("batterie usée", [a["cas"]["capacité 80 %"]["sans"], a["cas"]["capacité 80 %"]["tailles"][1]], [use["sans"], use["tailles"][0]])
    pareil("quatre années, sans batterie", a["heure_4"]["sans"], use["sans"])
    V, W = annees_variees()
    for nom, D, modes in (("neuves", V, ("auto", "regle_meteo")), ("variables", W, ("auto", "regle_meteo"))):
        refait = choix(D, modes, [5.0])
        pareil(f"années {nom}", {k: a["autres_annees"][nom][k] for k in refait}, refait)
    for p in ("35.0", "30.0"):
        refait = soir_moins_cher(J, float(p), [("regle_meteo", 5.0)])
        pareil(f"soir à {p}", {k: a["soir"][p][k] for k in refait}, refait)
    return a


def main():
    clair = beau_temps(79)
    jour = {c: np.round(clair * c, 1) for c in (0.2, 0.6, 0.9)}
    s, m = jour[0.6], MAISON
    sortie = {"temoin": {"soleil": arrondi(s, 1), "maison": arrondi(m, 2), "total_soleil": arrondi(s.sum(), 1), "total_maison": arrondi(m.sum(), 2),
                         "surplus": arrondi(np.maximum(s - m, 0).sum(), 2), "direct": arrondi(np.minimum(s, m).sum(), 2), "soir": arrondi(m[18:22].sum(), 1)}}
    # autoconsommation, puis plan
    simple = lambda t, E, x: -x * ETA if x < 0 else -x / ETA
    r = journee(s, m)
    mu = -r.eqlin.marginals[24:]
    essais = {"rien": journee(s, m, B=0.0).fun, "plan": r.fun, "B 3,1": journee(s, m, B=3.1, P=1.5).fun, "B 4": journee(s, m, B=4.0, P=1.5).fun,
              "stock 0,1": journee(s, m, depart=0.1).fun, "maison +0,1 à 20 h": journee(s, m + 0.1 * (np.arange(24) == 20)).fun, "P 1,6": journee(s, m, P=1.6).fun}
    sortie["plan"] = {"cout": {k: arrondi(v, 3) for k, v in essais.items()}, "auto": arrondi(suivre(s, m, 3.0, simple)[0], 3), "prix_B": arrondi(-r.upper.marginals.reshape(5, 24)[4].sum(), 3),
                      "mu": {str(h): arrondi(mu[h], 2) for h in (0, 12, 20)},
                      "courbe": [arrondi(journee(s, m, B=b, P=1.5).fun, 2) for b in np.arange(0, 6.01, 0.25)],
                      "tailles": {str(b): arrondi(journee(s, m, B=b).fun, 2) for b in (2.5, 5.0, 10.0)}}
    # la même journée, minute par minute ou presque : pas de 1 h, 30 min, 15 min, 6 min
    pas = {}
    for k in (1, 2, 4, 10):
        t = (np.arange(24 * k) + 0.5) / k
        doux = np.interp(t, np.arange(24) + 0.5, s)
        y = journee(doux / k, np.repeat(m, k) / k, np.repeat(ACHAT, k), B=3.0, P=1.5 / k)
        z = y.x.reshape(5, 24 * k)
        w = journee(doux / k, np.repeat(m, k) / k, np.repeat(ACHAT, k), B=5.0, P=2.5 / k)
        pas[str(60 // k)] = {"cout_3": arrondi(y.fun, 1), "prix_B": arrondi(-y.upper.marginals.reshape(5, 24 * k)[4].sum(), 2), "nuit_3": arrondi(z[2][: 6 * k].sum(), 2), "cout_5": arrondi(w.fun, 1), "nuit_5": arrondi(w.x.reshape(5, 24 * k)[2][: 6 * k].sum(), 2)}
    sortie["pas"] = pas
    neg = np.where(np.isin(np.arange(24), (11, 12, 13, 14)), -5.0, ACHAT)
    q = np.where(neg < 0, -5.0, VENTE)
    x = journee(s, m, neg, q)
    e = x.x.reshape(5, 24)
    libre = np.minimum(e[2], e[3])
    bs = np.arange(0.05, 5.5, 0.05)
    pente = np.full(len(bs), np.nan)

    def remplir(i, j):
        """La pente ne fait que baisser avec la taille : égale aux deux bouts, elle l’est partout entre eux."""
        for k in (i, j):
            if np.isnan(pente[k]):
                pente[k] = -journee(s, m, B=bs[k] + 0.0125, P=1.5).upper.marginals.reshape(5, 24)[4].sum()
        if abs(pente[i] - pente[j]) < 1e-9:
            pente[i : j + 1] = pente[i]
        elif j > i + 1:
            remplir(i, (i + j) // 2)
            remplir((i + j) // 2, j)

    remplir(0, len(bs) - 1)
    sortie["paliers"] = [[arrondi(bs[i], 2), arrondi(pente[i], 2)] for i in range(len(bs)) if i == 0 or abs(pente[i] - pente[i - 1]) > 1e-6]
    sortie["negatif"] = {"cout": arrondi(x.fun, 2), "deux_a_la_fois": bool(libre.max() > 0.01), "vente_plus_chere": int(journee(s, m, vente=16.0).status),
                         "ordinaire": int((np.minimum(r.x.reshape(5, 24)[2], r.x.reshape(5, 24)[3]) > 1e-6).sum())}
    # une prévision fausse, batterie de 5 kWh
    faux = {}
    for nom, prevu, vrai in (("juste", 0.6, 0.6), ("trop beau", 0.9, 0.2), ("trop gris", 0.2, 0.9)):
        a, b = jour[prevu], jour[vrai]
        p, C = planifier(a, m, 5.0, tout=True)
        prog, E = [], np.zeros(1)
        for t in range(24):
            prog.append(float(p.geste(C[t], t, np.array([m[t] - a[t]]), np.array([2.5]), E)[0]))
            E = E + prog[-1]

        def glisse(t, E, x):
            q, D = planifier(np.where(np.arange(24) == t, b, a * (1 + (b[t] / a[t] - 1 if a[t] else 0) * 0.8 ** np.abs(np.arange(24) - t))), m, 5.0, t=t)
            return float(q.geste(D, t, np.array([x]), np.array([2.5]), np.array([E]))[0])

        faux[nom] = {"parfait": journee(b, m, B=5.0).fun, "veille": suivre(b, m, 5.0, lambda t, E, x: prog[t])[0], "glissant": suivre(b, m, 5.0, glisse)[0], "auto": suivre(b, m, 5.0, simple)[0], "sans": journee(b, m, B=0.0).fun}
        faux[nom] = {k: arrondi(v, 1) for k, v in faux[nom].items()}
    sortie["prevision"] = faux
    # bilan de 10 années
    J = tirer(2027, 10)
    besoin = J["m"][:, :168].sum()
    F = {"sans": simule(J, 0.0, "sans")}
    for mode in ("auto", "regle", "regle_meteo", "veille", "glissant", "parfait"):
        F[mode] = simule(J, 5.0, mode, **CHOIX.get(f"base|5.0|{mode}", {}))
    F["fige"] = simule(J, 5.0, "glissant", fige=True, **CHOIX["base|5.0|glissant"])
    sans = F["sans"]["facture"]
    sortie["annee"] = {"soleil": arrondi(J["s"][:, :168].sum() / 10, 0), "maison": arrondi(besoin / 10, 0)}
    sortie["duel"] = {k: {"facture": arrondi(v["facture"].mean(), 0), "ecart_type": arrondi(v["facture"].std(ddof=1), 0), "gain": arrondi((sans - v["facture"]).mean(), 0),
                          "gain_min": arrondi((sans - v["facture"]).min(), 0), "gain_max": arrondi((sans - v["facture"]).max(), 0), "achat": arrondi(v["achat"].mean(), 0), "vente": arrondi(v["vente"].mean(), 0)} for k, v in F.items()}
    froid = J["saison"][:, 3] < 0  # automne et hiver : d’un équinoxe à l’autre
    sortie["charges"] = {nom: arrondi(F["glissant"]["prises"][:, ou].sum(1) / (7 * ou.sum()), 1) for nom, ou in (("hiver", froid), ("ete", ~froid))}
    d = F["regle_meteo"]["facture"] - F["glissant"]["facture"]
    sortie["paires"] = {"regle_meteo - glissant": arrondi([d.mean(), d.std(ddof=1), d.min(), d.max()], 1)}

    # tailles
    G = {}
    for B in TAILLES:
        for mode in ("auto", "regle_meteo", "glissant", "parfait"):
            G[B, mode] = F[mode] if B == 5 else simule(J, B, mode, **CHOIX.get(f"base|{B}|{mode}", {}))
    sortie["tailles"] = [{**bilan(f, B, mode, sans), "autonomie": arrondi(100 * (1 - f["achat"].sum() / besoin), 1)} for (B, mode), f in G.items()]
    sortie["autonomie_sans"] = arrondi(100 * (1 - F["sans"]["achat"].sum() / besoin), 1)
    sortie["dix_ans"] = [bilan(G[B, "glissant"], B, "glissant", sans, vie=10) for B in TAILLES[:3]]
    # tarif plat : l’autoconsommation y est le meilleur plan
    ref = simule(J, 0.0, "sans", prix=PLAT)["facture"]
    plat = {B: simule(J, B, "auto", prix=PLAT) for B in TAILLES[:3]}
    sortie["plat"] = {"sans": arrondi(ref.mean(), 0), "tailles": [bilan(f, B, "auto", ref) for B, f in plat.items()], "ecart_parfait": arrondi((plat[5.0]["facture"] - simule(J, 5.0, "parfait", prix=PLAT)["facture"]).max(), 1)}
    # essais annexes, relus et recontrôlés en partie
    annexes = lire_essais(J)
    sortie |= {k: annexes[k] for k in ("cas", "quart_heure", "heure_4", "autres_annees")}
    # intérêts et entretien, par taille, avec le meilleur pilote de chacune
    gains = {B: max((sans - G[B, mode]["facture"]).mean() for mode in ("regle_meteo", "glissant")) for B in TAILLES[:3]}
    cout = {B: FIXE + PAR_KWH * B for B in TAILLES[:3]}
    taux = np.arange(0, 0.12, 0.001)
    sortie["interets"] = {"annuite 3 %": arrondi(annuite(cout[5.0], 0.03), 0), "net 3 %": {str(B): arrondi(gains[B] - annuite(cout[B], 0.03), 0) for B in cout}, "net regle_meteo 3 %": arrondi((sans - G[5.0, "regle_meteo"]["facture"]).mean() - annuite(cout[5.0], 0.03), 0),
                          "dernier taux accepte (%)": arrondi(100 * max(t for t in taux if gains[5.0] - annuite(cout[5.0], t) >= 30), 1), "entretien 4 %": arrondi(0.04 * cout[5.0], 0), "net entretien": arrondi(gains[5.0] - cout[5.0] / VIE - 0.04 * cout[5.0], 0)}
    sortie |= {k: annexes[k] for k in ("cumul", "soir")}
    # part des jours de printemps et d’été où la règle avec météo ne charge rien la nuit
    pr = np.maximum(J["clair"] * J["prevu"] - J["base"], 0).reshape(J["n"], 8, 24).sum(2)[~froid, :7]
    sortie["surplus_vide"] = {"seuil": arrondi(5 / 0.75, 1), "part_ete": arrondi(100 * (0.75 * ETA * pr >= 5).mean(), 0)}
    # contrôle : le moteur retrouve linprog
    ecart = 0.0
    parfait = F["parfait"]
    semaine = J["m"] - J["s"]
    p, b = Plan(ACHAT, VENTE, 0.0, ETA), np.array([5.0])
    for i in (3, 16, 29, 42):
        C, E, cout = p.seuils(np.arange(48), semaine[i : i + 1, :48], b / 2, b, True), np.zeros(1), 0.0
        for t in range(48):
            d = float(p.geste(C[t], t, semaine[i : i + 1, t], b / 2, E)[0])
            r = semaine[i, t] + (d / ETA if d > 0 else d * ETA)
            E, cout = E + d, cout + ACHAT[t % 24] * max(r, 0) - VENTE * max(-r, 0)
        ecart = max(ecart, abs(cout - journee(J["s"][i, :48], J["m"][i, :48], np.tile(ACHAT, 2), B=5.0).fun))
    sortie["controle"] = bool(ecart < 1e-6 and all((parfait["facture"] <= v["facture"] + 1e-9).all() for v in F.values()))
    # simulateur : une journée connue d’avance
    sortie["simulateur"] = [{"taille": B, "soir": p, "ciel": c, "cout": arrondi(journee(jour[c], m, np.where(ACHAT == 40, p, ACHAT), B=B).fun, 2)} for B in (0.0, 2.5, 5.0, 10.0) for p in (25.0, 40.0) for c in jour]
    print(json.dumps(sortie, ensure_ascii=False, indent=1))


regler() if "--regler" in sys.argv else essais_annexes() if "--essais" in sys.argv else main()
