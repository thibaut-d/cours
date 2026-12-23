"""Valeurs de référence de la leçon « Thermique d’un bâtiment » : simulateur, cartes et images.

Écrites dans src/lib/simulateurs/references/projet-batiment.json par :
node scripts/verifier-code.mjs --ecrire projet-batiment
« table » : autre méthode que celle du site. Le réseau est résolu par l’exponentielle de matrice exacte entre deux
instants, à puissance constante, et la puissance est cherchée pièce par pièce. Le reste reprend les programmes de la leçon.
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.linalg import expm

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "contenu/superieur/simulation/projet-batiment/code"))
import calage  # noqa: E402
import decision  # noqa: E402
from mur import maille  # noqa: E402
from pas import simuler  # noqa: E402
from reseau import assembler, logement  # noqa: E402
from semaine import consigne, meteo  # noqa: E402

AIRS = [0, 3, 6]


def exact(mur, inertie, h=1800):
    G, b, C = logement(mur, 30, 1.34 * inertie, 8 * inertie)
    t, Td = meteo(h)
    grand = np.zeros((18, 18))
    grand[:9, :9], grand[:9, 9:] = -G / C, np.eye(9) / C
    e = expm(grand * h)
    A, B = e[:9, :9], e[:9, 9:]
    K = np.linalg.inv(B[np.ix_(AIRS, AIRS)])
    T, chaleur, payee, faces = np.full(9, 18.0), 0, 0, []
    for u, d, v in zip(t, Td, consigne(t)[:, :, 0]):
        q = b[:, 0] * d
        q[AIRS] += 200
        libre = A @ T + B @ q
        P = np.clip(K @ (v - libre[AIRS]), 0, 3000)
        T = libre + B[:, AIRS] @ P
        if u > 1e-9:
            chaleur += P.sum() * h / 3.6e6
            payee += P.sum() * h / 3.6e6 / (2.6 + 0.05 * d)
            if v[0] == 20:
                faces.append(T[0] - (T[0] - T[2]) * 2 / 3)
    return chaleur, payee, min(faces), np.mean(faces)


table = []
for cm in (0, 7, 14):
    for inertie in (0.5, 1, 2):
        c, p, f, m = exact(1 / (1 / 80 + cm / 100 / 0.04 / 20), inertie)
        table.append(dict(isolant=cm, inertie=inertie, chaleur=round(c, 1), payee=round(p, 1), faceMin=round(f, 1), faceMoyenne=round(m, 1)))

# Refroidissement, chauffage coupé, départ 20 °C partout, 0 °C dehors, 200 W gratuits oubliés.
G, b, C = logement()
taux = np.sort(-np.linalg.eigvals(G / C).real * 3600)
I = np.eye(9) * C / 3600
cn, ei = [20.0], [20.0]
T, U = 20 + 0 * b, 20 + 0 * b
for _ in range(6):
    T = np.linalg.solve(I + G / 2, (I - G / 2) @ T)
    U = np.linalg.solve(I + G, I @ U)
    cn.append(round(float(T[0, 0]), 2))
    ei.append(round(float(U[0, 0]), 2))
exacte = [round(float((expm(-G / C * 600 * k) @ (20 + 0 * b))[0, 0]), 2) for k in range(37)]


def euler(h):
    T = 20 + 0 * b
    for _ in range(24 * 3600 // h):
        T = T - h / C * (G @ T)
    return T[0, 0]


raide = dict(rapide=round(taux[0], 1), lent=round(taux[-1], 3), limite=round(120 / abs(taux[0]), 1), cn=cn, implicite=ei, exacte=exacte, euler8=round(euler(480), 1), euler10=float(f"{euler(600):.1g}"))

# Bilan : trois fautes ; le défaut du deuxième pas, en watts.
def defaut(G, b, C):
    v, Q = np.array([[20], [17], [20]]), np.full((3, 1), 200)
    T, P = simuler(G, b, C, [0] * 3, [v] * 3, [Q] * 3, 3600)
    return round(abs(float((C * (T[2] - T[1])).sum() / 3600 - P[2].sum() - 600 + (b * T[2]).sum())), 1)


sens, oubli = G.copy(), G.copy()
sens[0, 3] = 0
oubli[0, 0] -= 30
fautes = dict(juste=defaut(G, b, C), sensUnique=defaut(sens, b, C), oubli=defaut(oubli, b, C), murFaux=defaut(*logement(8)))

# Le mur maillé pendant la semaine, et le profil dans le béton au plus froid.
t, Td = meteo(600)
Q = np.full((len(t), 3, 1), 200)
murs = {}
for nom, isolant in (("nu", 0), ("isole", 0.0875)):
    for N in (1, 3, 20):
        reseau, airs = maille(N, isolant)
        T, P = simuler(*reseau, Td, consigne(t), Q, 600, airs)
        s = t > 0
        murs[f"{nom}{N}"] = (T[s][:, 0, 0], (T[:, 0] - (T[:, 0] - T[:, 2]) / (1 + 0.5 / N))[s, 0], P[s][:, 0, 0], T[s][:, 2 : 2 + N, 0])
jour = consigne(t[t > 0])[:, 0, 0] == 20
ecarts = {}
for nom in ("nu", "isole"):
    for N in (1, 3):
        (a, f, p, _), (a2, f2, p2, _) = murs[f"{nom}{N}"], murs[f"{nom}20"]
        ecarts[f"{nom}{N}"] = dict(energie=round(100 * (p.sum() / p2.sum() - 1), 2), air=round(abs(a - a2).max(), 1), face=round(abs(f - f2).max(), 1), puissance=round(abs(p - p2).max()))
k = int(np.argmin(np.where(jour, murs["nu20"][1], 99)))
profil = {n: dict(air=round(murs[f"{n}20"][0][k], 2), face=round(murs[f"{n}20"][1][k], 2), beton=np.round(murs[f"{n}20"][3][k], 2).tolist()) for n in ("nu", "isole")}
tranche = slice(2 * 144, 3 * 144 + 1, 3)
faces = {n: np.round(murs[f"nu{n}"][1][tranche], 2).tolist() for n in (1, 3, 20)}

# Relevés et réglages.
res = {}
for f in (0, 1):
    for q in (100, 200, 300):
        z = calage.least_squares(calage.residus, [80, 30], method="lm", x_scale=[80, 30], args=(f, calage.REGLER, q))
        res[f"face{f}Q{q}"] = np.round(z.x, 1).tolist() + [round(float(z.x.sum()), 1)]
calcules = {n: np.round(calage.modele(q)[0][:, 0], 2).tolist() for n, q in (("plans", (80, 30)), ("regle", (70, 32)))}
releves = dict(dehors=calage.Td.tolist(), sejour=calage.air[:, 0].tolist(), face=calage.face[:, 0].tolist(), puissance=calage.P[:, 0].tolist())

# Autre échange supposé entre l’air et le mur (W/(m²·K)) : même réglage, mêmes relevés, avec la surface du mur.
def residus_echange(q, echange):
    surface = 1 / (20 * echange)
    r, liens, dehors = surface + 1 / 320, [(0, 3, 20), (3, 6, 20)], []
    for a in AIRS:
        liens += [(a, a + 1, 200), (a, a + 2, 1 / r)]
        dehors += [(a, q[1]), (a + 2, 1 / (1 / q[0] - r))]
    G, b, C = assembler(liens, dehors, [0.10, 1.34, 8] * 3)
    gains = np.zeros((192, 9))
    gains[:, AIRS] = calage.P + 200
    M = np.linalg.inv(np.eye(9) * C / 3600 + G)
    T, Ts = np.linalg.solve(G, b[:, 0] * calage.Td[:24].mean() + gains[:24].mean(axis=0)), []
    for d, g in zip(calage.Td, gains):
        T = M @ (C[:, 0] / 3600 * T + b[:, 0] * d + g)
        Ts.append(T)
    a, w = np.array(Ts)[:, 0::3], np.array(Ts)[:, 2::3]
    f = a - (a - w) * surface / r
    return np.concatenate([(calage.air - a)[calage.REGLER].ravel(), (calage.face - f)[calage.REGLER].ravel()])


echanges = {}
for e in (7, 8, 9):
    z = calage.least_squares(residus_echange, [80, 30], method="lm", x_scale=[80, 30], args=(e,))
    echanges[e] = [round(float(z.x[0]), 1), round(float(z.x.sum()), 1)]


# Énergie des jours de contrôle, avec d’autres réglages : écart en %.
def ecart_energie(mur, air):
    voulu, Q = consigne(np.arange(1, 193)), np.full((192, 3, 1), 200)
    p = simuler(*logement(mur, air), calage.Td, voulu, Q, 3600)[1][calage.CONTROLER].sum()
    return round(float(100 * (p / calage.P[calage.CONTROLER].sum() - 1)), 1)


controles = dict(plan=ecart_energie(80, 30), regle=ecart_energie(70, 32), autre=ecart_energie(50, 52))

# Les écarts du réglage se suivent d’une heure à l’autre ; puis vingt autres séries de relevés.
suivis = []
for f in (0, 1):
    z = calage.least_squares(calage.residus, [80, 30], method="lm", x_scale=[80, 30], args=(f, calage.REGLER))
    e = z.fun.reshape(-1, 96, 3)
    suivis.append(round(float(np.mean([np.corrcoef(x[:-1, k], x[1:, k])[0, 1] for x in e for k in range(3)])), 1))
garde = calage.Td, calage.P, calage.air, calage.face
murs20 = [[], []]
for k in range(20):
    calage.Td, calage.P, calage.air, calage.face = calage.fabriquer(graine=(2026, 64, 100 + k))
    for f in (0, 1):
        murs20[f].append(calage.least_squares(calage.residus, [80, 30], method="lm", x_scale=[80, 30], args=(f, calage.REGLER)).x[0])
calage.Td, calage.P, calage.air, calage.face = garde
series = dict(suivi=suivis, airSeul=[round(float(v), 1) for v in (min(murs20[0]), max(murs20[0]))], avecFace=[round(float(v), 1) for v in (min(murs20[1]), max(murs20[1]))])

# Tirages : 200 couples et l’histogramme de l’écart ; part de A selon les ponts thermiques, puis selon le mur.
tires = decision.tirer(5000, [2026, 64, 2], 0, 2)
_, mur, _, ponts, k, _ = tires
avant, B, f0, A, AB, fA = decision.comparer(tires, 1800)
D = A - B
rangs = np.argsort(np.argsort(mur)) // 1000
part = lambda oui: round(float(oui.mean()), 2)
Bmieux, Bmoins = B * k / (k + 0.1), B * k / (k - 0.1)  # la même pompe, 10 % meilleure ou moins bonne
semaine = dict(
    couples=[[round(float(x)), round(float(y))] for x, y in zip(A[:200], B[:200])],
    histogramme=np.histogram(D, np.arange(-240, 261, 20))[0].tolist(),
    medianes=[round(float(np.median(x))) for x in (avant, A, B, AB)],
    ecartTypes=[round(float(D.std())), round(float(np.hypot(A.std(), B.std())))],
    gagneA=int((A < B).sum()),
    parPonts=[part((A < B)[(ponts >= p) & (ponts < p + 2)]) for p in (2, 4, 6, 8, 10)],
    parMur=[part((A < B)[rangs == q]) for q in range(5)],
    pompeMieux=part(A < Bmieux),
    pompeMoins=part(A < Bmoins),
    pompeMieuxEtPonts=part((Bmieux < A)[ponts >= 10]),
    faceAvant=[round(float(v), 1) for v in (np.median(f0), f0.max())],
    faceApres=[round(float(v), 1) for v in (fA.min(), np.median(fA))],
)


# Dispersion de A − B si une seule grandeur devenait connue ; mur, ponts et météo : pas de temps de 2 h, 2 000 tirages.
def dispersion(i, valeur):
    x = [v[:2000].copy() for v in tires]
    if i == 1:
        x[2] += x[1] - valeur  # la somme mur + air est gardée
    x[i][:] = valeur
    r = decision.comparer(x, 7200)
    return round(float((r[3] - r[1]).std()))


connu = dict(rien=round(float(D.std())), mur=dispersion(1, 70), pompe=round(float((A - B * k).std())), ponts=dispersion(3, 7), meteo=dispersion(5, 0))
hiver = decision.comparer(decision.tirer(500, [2026, 64, 3], 6, 1), 7200, 26, 4)
saison = dict(medianes=[round(float(np.median(hiver[i]))) for i in (0, 3, 1, 4)], gagneA=int((hiver[3] < hiver[1]).sum()), faceMaxAvant=round(float(hiver[2].max()), 1))


# Hiver : pas de temps de 2 h contre 30 min, mur nu puis isolé avec 7 W/K de ponts ; écart en %.
def chaleur(mur, air, h, n=1, lent=0, moyenne=0.0):
    t, Td = meteo(h, n, lent)
    P = simuler(*logement(mur, air), Td + moyenne, consigne(t), np.full((len(t), 3, 1), 200), h)[1]
    return P[t > 0].sum() * h / 3.6e6


pasHiver = [round(float(100 * abs(chaleur(m, 32, 7200, 26, 4, 6) / chaleur(m, 32, 1800, 26, 4, 6) - 1)), 2) for m in (70, 1 / (1 / 70 + 0.0875) + 7)]

# Essai avec du soleil : logement isolé, 5 °C dehors en moyenne, jusqu’à 1 500 W par pièce, au plus fort à 12 h 30.
soleil = []
t, Td = meteo(1800)
midi = 200 + 1500 * np.maximum(0, np.cos(np.pi * (t % 24 - 12.5) / 8)) * (abs(t % 24 - 12.5) < 4)
for inertie in (0.5, 1, 2):
    T, P = simuler(*logement(10, 30, 1.34 * inertie, 8 * inertie), Td + 5, consigne(t), np.repeat(midi[:, None], 3, axis=1)[..., None], 1800)
    soleil.append([round(float(P[t > 0].sum() / 2000)), round(float(T[t > 0][:, 0, 0].max()), 1)])

# Quarante tranches contre vingt (écart en % et en °C), et limite d’Euler explicite pour vingt tranches (min).
t, Td = meteo(600)
fins = []
for N in (20, 40):
    r, airs = maille(N)
    T, P = simuler(*r, Td, consigne(t), np.full((len(t), 3, 1), 200), 600, airs)
    fins.append((P[t > 0].sum(), (T[:, 0] - (T[:, 0] - T[:, 2]) / (1 + 0.5 / N))[t > 0, 0]))
r = maille(20)[0]
tranches = dict(energie=round(float(100 * abs(fins[1][0] / fins[0][0] - 1)), 2), face=round(float(abs(fins[1][1] - fins[0][1]).max()), 2), explicite=round(float(2 / abs(np.linalg.eigvals(r[0] / r[2])).max() / 60), 1))

# Premier pas de temps du thermostat : une heure, départ 18 °C, 0 °C dehors.
G, b, C = logement()
M = np.linalg.inv(np.eye(9) * C / 3600 + G)
E = np.eye(9)[:, AIRS]
libre = (M @ (C / 3600 * 18 + E @ np.full((3, 1), 200)))[AIRS]
R = (M @ E)[AIRS]
thermostat = dict(libre=round(float(libre[0, 0]), 1), puissance=round(float(np.linalg.solve(R, np.array([[20], [17], [20]]) - libre)[0, 0])), parKW=[round(float(1000 * R[i, 0]), 2) for i in (0, 1)])

# Le logement fabriqué, dont on connaît tout : la semaine froide, après travaux, selon les ponts thermiques.
def vrai(isolant, pont, N=20):
    liens, dehors, cap = [(0, 22, 20), (22, 44, 20)], [], []
    for a, S in zip((0, 22, 44), (21, 19, 22)):
        liens += [(a, a + 1, 200), (a, a + 2, S / (1 / 8 + 0.1 / 1.6 / N))] + [(j, j + 1, 1.6 * S * N / 0.2) for j in range(a + 2, a + N + 1)]
        dehors += [(a, 30 + pont), (a + N + 1, S / (0.1 / 1.6 / N + 1 / 25 + isolant))]
        cap += [0.10, 1.34] + [0.4 * S / N] * N
    t, Td = meteo(1800)
    P = simuler(*assembler(liens, dehors, cap), Td, consigne(t), np.full((len(t), 3, 1), 200), 1800, (0, 22, 44))[1]
    P = P[t > 0].sum(axis=(1, 2)) / 2000
    return round(float(P.sum())), round(float((P / (2.6 + 0.05 * Td[t > 0])).sum()))


verite = dict(avant=vrai(0, 0), pont2=vrai(1.75, 2)[0], pont7=vrai(1.75, 7)[0], pont12=vrai(1.75, 12)[0])


def propre(x):
    if isinstance(x, dict):
        return {str(k): propre(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [propre(v) for v in x]
    return x if isinstance(x, (int, str)) else float(x) + 0.0


print(json.dumps(propre(dict(table=table, raide=raide, fautes=fautes, ecarts=ecarts, profil=profil, faces=faces, reglages=res, calcules=calcules, releves=releves, semaine=semaine, saison=saison, verite=verite, echanges=echanges, controles=controles, series=series, connu=connu, pasHiver=pasHiver, soleil=soleil, tranches=tranches, thermostat=thermostat)), ensure_ascii=False))
