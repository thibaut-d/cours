"""Valeurs de référence de la leçon « Solveur physique contre modèle neuronal ».

Écrites dans src/lib/simulateurs/references/projet-physique-contre-neuronal.json par :
node scripts/verifier-code.mjs --ecrire projet-physique-contre-neuronal

Aucun entraînement ici : projet-physique-contre-neuronal-poids.json garde le relevé des essais (douze réglages par méthode sur
200 journées de choix, puis cinq campagnes neuves jugées sur 1 000 journées) et les réglages arrondis de deux FNO (campagne
201), et la journée des programmes vue par les modèles réduits et le noyau (campagne 201). « sol24 », « pod24 » : mêmes
méthodes, nourries des seules 24 températures horaires, jointes par des droites. Recalculés ici : solveurs, FNO, coûts (les 278
réglages du solveur essayés avant le protocole compris), réglages retenus par la règle, seuils et courbes du simulateur.

Mur à cire : 12 cm, 1,6 W/(m·K), 2 MJ/(m³·K), plus 20 MJ/m³ autour de 26 °C ; dehors 20 W/(m²·K), pièce 24 °C et 8 W/(m²·K).
Températures en °C, temps en jours. Erreur d'une journée : plus grand des 24 écarts horaires de la face côté pièce.
"""
import json
import os
from pathlib import Path

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np

R = lambda v, d=2: round(float(v), d) + 0.0
CHIFFRES = lambda v, c=2: float(f"{float(v):.{c - 1}e}")
JOUR, C, HE, HI, P2, FFT = 86400, 2e6, 20, 8, 2 * np.pi, 2.5 * 24 * np.log2(24)
G = json.loads(Path(__file__).with_name("projet-physique-contre-neuronal-poids.json").read_text(encoding="utf8"))


def dehors(p, P):
    w = P2 * np.arange(P) / P
    return p @ np.array([np.ones(P), np.cos(w), np.sin(w), np.cos(2 * w), np.sin(2 * w)])


def tirer(n, graine, moyenne=(18, 32), onde=(4, 12), seconde=(0, 3)):
    r = np.random.default_rng(graine)
    m, a, f, b, g = r.uniform(*moyenne, n), r.uniform(*onde, n), r.uniform(0, P2, n), r.uniform(*seconde, n), r.uniform(0, P2, n)
    return np.c_[m, a * np.cos(f), a * np.sin(f), b * np.cos(g), b * np.sin(g)]


stock = lambda T: T + 5 * (1 + np.tanh(T - 26))
TABLE = np.linspace(-20, 90, 11001)


def solveur(p, genre, N, P, jours, tours=2, chaque=False):
    """genre « imp » : Crank-Nicolson et Newton ; « exp » : explicite sur la chaleur stockée. Une colonne par journée."""
    Te, dx = dehors(p, P).T, 0.12 / N
    g, he, hi = 1.6 / dx / C * JOUR, HE / C * JOUR, HI / C * JOUR
    v, x = np.full((N + 1, 1), dx * P), np.arange(N + 1)[:, None] * dx
    v[[0, -1]] /= 2
    m = Te.mean(0)
    T = m + (24 - m) * (1 / HE + x / 1.6) / (1 / HE + 0.12 / 1.6 + 1 / HI)
    diag = np.r_[g + he, np.full(N - 1, 2 * g), g + hi][:, None]

    def entre(T, te):
        q, y = g * (T[:-1] - T[1:]), np.empty_like(T)
        y[0], y[1:-1], y[-1] = he * (te - T[0]) - q[0], q[:-1] - q[1:], q[-1] + hi * (24 - T[-1])
        return y

    sortie, S, TS, F = np.empty((jours, P, len(p))), stock(T), stock(TABLE), entre(T, Te[0])
    for i in range(jours * P):
        te = Te[(i + 1) % P]
        if genre == "exp":
            S = S + entre(T, Te[i % P]) / v
            T = np.interp(S, TS, TABLE)
        else:
            U, S = T, stock(T)
            for _ in range(tours):
                th = np.tanh(U - 26)
                r = (entre(U, te) + F) / 2 - v * (U + 5 * (1 + th) - S)
                d = v * (1 + 5 * (1 - th * th)) + diag / 2
                for a in range(1, N + 1):
                    q = g / 2 / d[a - 1]
                    d[a] -= q * g / 2
                    r[a] += q * r[a - 1]
                r[N] /= d[N]
                for a in range(N - 1, -1, -1):
                    r[a] = (r[a] + g / 2 * r[a + 1]) / d[a]
                U = U + r
            T, F = U, entre(U, te)
        sortie[i // P, i % P] = T[-1]
    heures = np.roll(sortie, 1, axis=1)[:, :: P // 24].transpose(0, 2, 1)  # l'instant 24 h est aussi 0 h
    return heures if chaque else heures[-1]


def fno(poids, Te):
    """FNO sur 24 points : montée, couches (8 modes, matrice locale, tanh), descente."""
    w, couches = poids["w"], poids["couches"]
    th, i = np.array(poids["valeurs"]) / 1000, 0

    def lire(*f):
        nonlocal i
        i += int(np.prod(f))
        return th[i - int(np.prod(f)) : i].reshape(f)

    v = (Te[:, :, None] - 25) / 6 * lire(1, w) + lire(1, w)
    for _ in range(couches):
        A = lire(8, w, w) + 1j * lire(8, w, w)
        Y = np.zeros((len(Te), 13, w), complex)
        Y[:, :8] = np.einsum("nki,kij->nkj", np.fft.rfft(v, axis=1)[:, :8], A)
        v = np.tanh(np.fft.irfft(Y, 24, axis=1) + v @ lire(w, w) + lire(1, w))
    return 24 + 3 * (v @ lire(w, 1) + lire(1, 1))[:, :, 0]


erreur = lambda a, b: abs(a - b).max(1)
trois = lambda e: [R(q) for q in np.percentile(e, [50, 95, 100])]

# --- Opérations d'un appel (+ − × ÷ : 1 ; tanh, exponentielle, racine : 10 ; FFT réelle : 2,5 N log₂ N)
def reduit(k, m, P):
    tour = 2 * k * k * m + 5 * k * m + 17 * m + 2 / 3 * k**3 + 4 * k * k + 3 * k
    return 3 * P * (2 * tour + 14 * m + 4 * k * m + 2 * k * k + 7 * k + 10)


def levenberg(lignes, p, tours):
    return tours * (lignes * p * p + 2 / 3 * p**3 + 10 * lignes * p)


APPEL = {
    "solveur": lambda s, N, P, j: P * j * ((N + 1) * (11 if s == "exp" else 76) + 10),
    "reduit": reduit,
    "lineaire": lambda n, l: 24 * 50,
    "noyau": lambda n, l: 53 * n + 384 + 240 + 2 * FFT + 100,
    "fno": lambda w, c, n: 96 * w + c * (2 * w * FFT + 112 * w * w + 288 * w),
    "pinn_jour": lambda w, l, m: levenberg(m + 96, 5 * w + 1, 150),
    "pinn_famille": lambda w, l, m: 24 * (2 * w * w + 23 * w) + 8 * w + 60 + FFT,
}
DONNEE = APPEL["solveur"]("imp", 12, 96, 3)


def avance():
    """Appels des 278 réglages du solveur essayés sur 200 journées à part, avant d'écrire les douze du protocole."""
    imp = lambda N, P, j, tours: P * j * ((N + 1) * tours * 38 + 10)
    pas, exp = (12, 24, 48, 96), ((2, (48, 96)), (3, (96, 144, 192)), (4, (168, 240)), (5, (264, 360)), (6, (360, 480)), (8, (648,)))
    un = [imp(N, P, 5, 1) for N in (2, 3, 4, 6, 8, 12, 16) for P in pas] * 2 + [imp(12, 96, j, 2) for j in range(1, 7)]
    deux = [imp(N, P, j, t) for N in (2, 3, 4, 6, 8, 12) for P in pas for j in (2, 3) for t in (2, 3)] * 2
    return un + deux + [APPEL["solveur"]("exp", N, P, j) for N, Ps in exp for P in Ps for j in (2, 3)]


APPRENDRE = {  # tous les essais, données comprises ; un tour de descente compte trois appels par exemple
    "solveur": lambda r: 200 * sum(avance()),
    "reduit": lambda r: 20 * 3 * 96 * (25 * 76 + 10) + 2 * 5760 * 25 * 25 * 2,
    "lineaire": lambda r: 400 * DONNEE + sum(n * 24 * 1250 + 2 * 25**3 for n, *_ in r),
    "noyau": lambda r: 400 * DONNEE + sum(2 / 3 * n**3 + 30 * n * n for n, *_ in r),
    "fno": lambda r: 800 * DONNEE + 8000 * 100 * 3 * sum(APPEL["fno"](*x[:3]) for x in r),
    "pinn_jour": lambda r: 0,
    "pinn_famille": lambda r: sum(levenberg(1.4 * m, w * w + 9 * w + 1 + w, 300) for w, l, m, *_ in r),
}
sortie = {"methodes": {}, "retenus": {}, "avance": {"reglages": len(avance()), "operations": CHIFFRES(200 * sum(avance()), 3)}}
for nom, essais in G["choix"].items():
    k = len(essais[0]) - 3
    appels = [APPEL[nom](*x[:k]) for x in essais]
    vus = 24 if nom == "pinn_jour" else 200
    sortie["methodes"][nom] = {
        "essais": [[int(round(a)), R(x[k + 1], 3)] for a, x in zip(appels, essais)],
        "preparation": CHIFFRES(APPRENDRE[nom](essais) + vus * sum(appels), 3),
        "meilleure": R(min(x[k + 1] for x in essais)),
    }
    # Règle écrite d'avance : le moins cher par appel parmi ceux qui tiennent 0,8 fois la cible sur les journées de choix
    for cible in (1, 0.5, 0.2, 0.1, 0.05):
        bons = [(a, x[:k]) for a, x in zip(appels, essais) if x[k + 1] <= 0.8 * cible]
        sortie["retenus"].setdefault(str(cible), {})[nom] = [int(round(min(bons)[0])), min(bons)[1]] if bons else None
sortie["juge"], sortie["donnee"] = G["juge"], DONNEE

prep = {n: m["preparation"] for n, m in sortie["methodes"].items()}
cs, cf = (sortie["retenus"]["0.2"][n][0] for n in ("solveur", "fno"))
un = 8000 * 100 * cf
douze = 200 * sum(APPEL["solveur"](*x[:4]) for x in G["choix"]["solveur"])  # sans les 278 essais d'avance
sortie["avance"]["douze_essais"] = CHIFFRES(douze, 3)
reduits = {c: sortie["retenus"][c]["reduit"][0] - sortie["retenus"][c]["solveur"][0] for c in ("0.2", "0.1")}
tous = (prep["fno"] - 800 * DONNEE) / 3
sortie["seuil"] = {
    "solveur devant le modèle réduit": {c: CHIFFRES((prep["solveur"] - prep["reduit"]) / d) for c, d in reduits.items()},
    "n": CHIFFRES((prep["fno"] - prep["solveur"]) / (cs - cf)),
    "un_seul_entrainement": CHIFFRES((800 * DONNEE + 2 * un) / (cs - cf)),
    "retour_plus_cher": CHIFFRES((800 * DONNEE + 4 * tous) / (cs - cf)),
    "sans_marge_0.1": CHIFFRES((prep["fno"] - prep["solveur"]) / (sortie["retenus"]["0.1"]["solveur"][0] - APPEL["fno"](8, 3, 800))),
}

# --- Recalcul : solveurs et FNO sur 200 journées de choix, vérité à 16 cases et 144 pas
p = tirer(200, 2001)
vrai = solveur(p, "imp", 16, 144, 3)
jours = solveur(p, "imp", 8, 48, 3, chaque=True)
sortie["recalcul"] = {
    "8 cases, 48 pas": trois(erreur(jours[2], vrai)),
    "un tour": trois(erreur(solveur(p, "imp", 8, 48, 3, 1), vrai)),
    "jours": [R(np.percentile(erreur(j, vrai), 95)) for j in jours[:2]],
}
chaud = tirer(200, 4001, (32, 38), (8, 14))
vrai_chaud = solveur(chaud, "imp", 16, 144, 3)
for nom, poids in G["poids"].items():
    sortie["recalcul"][f"fno {nom}"] = [R(q, 1) if q > 1 else R(q) for q in np.percentile(erreur(fno(poids, dehors(p, 24)), vrai), [50, 95])]
    sortie["recalcul"][f"fno {nom}, canicule"] = R(np.percentile(erreur(fno(poids, dehors(chaud, 24)), vrai_chaud), 95), 1)

# --- Courbes : la journée des programmes, et une journée de canicule
moyen = int(np.argsort(erreur(fno(G["poids"]["8-2"], dehors(chaud, 24)), vrai_chaud))[100])  # la 101e erreur sur 200
jour = np.array([[28, 10, 0, 0, 2.0]])
liste = lambda c: [R(x) for x in c[0]]
sortie["courbes"] = {"dehors": liste(dehors(jour, 24)), "vrai": liste(solveur(jour, "imp", 24, 240, 4))}
for cible, r in sortie["retenus"].items():
    sortie["courbes"][f"solveur {cible}"] = liste(solveur(jour, *r["solveur"][1]))
sortie["courbes"] |= G["courbes"]
sortie["courbes"]["fno 0.2"] = liste(fno(G["poids"]["8-2"], dehors(jour, 24)))
sortie["courbes"]["canicule"] = [liste(dehors(chaud[moyen : moyen + 1], 24)), liste(vrai_chaud[moyen : moyen + 1]), liste(fno(G["poids"]["8-2"], dehors(chaud[moyen : moyen + 1], 24))), liste(solveur(chaud[moyen : moyen + 1], "imp", 8, 48, 3))]
print(json.dumps(sortie, ensure_ascii=False, indent=1))
