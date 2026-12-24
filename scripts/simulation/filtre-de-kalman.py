"""Leçon « Observabilité et filtre de Kalman » : valeurs de référence, en JSON.
Toutes les séries sont traitées ensemble : le gain ne dépend pas des relevés."""
import json

import numpy as np
from scipy.linalg import expm, solve_discrete_are
from scipy.stats import chi2

N, n, R = 2000, 144, 0.04  # journées, relevés par journée, variance du thermomètre (°C²)
M0, V0 = np.array([20.0, 17.0]), np.diag([1.0, 9.0])
PHI = 200 + 600.0 * (np.arange(n) >= 48)
r = lambda v, d=3: round(float(v), d) + 0.0
rs = lambda t, d=3: [r(v, d) for v in np.ravel(t)]
rms = lambda e: np.sqrt((e**2).mean((0, 1)))
sortie = {}


def modele(ech=200.0, h=1 / 6, qa=1.2, qm=0.15):
    A = 3600 * np.array([[-(40 + ech) / 0.10e6, ech / 0.10e6], [ech / 1.34e6, -ech / 1.34e6]])
    E = expm(h * np.block([[-A, np.diag([qa**2, qm**2])], [np.zeros((2, 2)), A.T]]))
    B = expm(h * np.block([[A, np.array([[0.036], [0]])], [np.zeros((1, 3))]]))[:2, 2]
    F = E[2:, 2:].T
    return F, B, F @ E[:2, 2:]


def simuler(m, graine, w=PHI):
    (F, B, Q), rng = m, np.random.default_rng(graine)
    G, X = np.linalg.cholesky((Q + Q.T) / 2), []
    x = M0 + rng.normal(size=(N, 2)) @ np.sqrt(V0)
    for u in w:
        x = x @ F.T + B * u + rng.normal(size=x.shape) @ G.T
        X.append(x)
    X = np.array(X)
    return X, X[:, :, 0] + 0.2 * rng.normal(size=X.shape[:2])


def filtrer(m, z, R=R, alpha=1.0, borne=np.inf):
    (F, B, Q), V, x, s = m, V0, np.tile(M0, (z.shape[1], 1)), []
    for u, y in zip(np.resize(PHI, len(z)), z):
        p, U = x @ F.T + B * u, F @ V @ F.T + alpha * Q
        S = U[0, 0] + R
        K, nu = U[:, 0] / S, y - p[:, 0]
        x = p + np.outer(np.clip(nu, -borne * S**0.5, borne * S**0.5), K)
        V = U - S * np.outer(K, K)
        s.append((x, V, p, U, nu, S))
    x, V, p, U, nu, S = (np.array([e[i] for e in s]) for i in range(6))
    return {"x": x, "V": V, "p": p, "U": U, "nu": nu, "S": S, "u": np.sqrt(np.diagonal(V, axis1=1, axis2=2))}


def lisser(m, f):
    x, V = f["x"].copy(), f["V"].copy()
    for k in range(n - 2, -1, -1):
        M = f["V"][k] @ m[0].T @ np.linalg.inv(f["U"][k + 1])
        x[k] += (x[k + 1] - f["p"][k + 1]) @ M.T
        V[k] += M @ (V[k + 1] - f["U"][k + 1]) @ M.T
    return x, np.sqrt(np.diagonal(V, axis1=1, axis2=2))


vrai = modele()
F, B, Q = vrai

# Passage au pas, et bruit de modèle selon le pas.
sortie["pas"] = []
for mn in (1, 10, 20, 60):
    f, b, q = modele(h=mn / 60)
    sortie["pas"].append({"min": mn, "F": rs(f), "Q": rs(q, 4), "air": r(q[0, 0] ** 0.5), "mur": r(q[1, 1] ** 0.5), "naif_air": r(1.2 * (mn / 60) ** 0.5), "naif_mur": r(0.15 * (mn / 60) ** 0.5)})
sortie["b600"] = rs(B * 600, 3)

# Deux murs possibles, un seul air : 20 °C au départ, chauffage coupé.
sortie["deux_murs"] = [{"mur": t, "air": rs([(np.linalg.matrix_power(F, k) @ [20, t] + sum(np.linalg.matrix_power(F, j) @ B * 200 for j in range(k)))[0] for k in range(7)], 2)} for t in (14, 18)]


def information(F, H, k):
    O = np.array([H @ np.linalg.matrix_power(F, j) for j in range(k)])
    return O.T @ O / R


# Écart type sur le mur de départ, sans a priori ni bruit de modèle, après k relevés.
H = np.array([1.0, 0.0])
sortie["rang"] = int(np.linalg.matrix_rank(np.array([H, H @ F])))
sortie["apres"] = [{"releves": k, "mur": r(np.linalg.inv(information(F, H, k))[1, 1] ** 0.5, 2)} for k in (2, 4, 7, 13)]

# Deux murs, un seul thermomètre : même échange, 100 PHI/K chacun, capacités plus ou moins différentes.
sortie["jumeaux"] = []
for e in (0, 0.05, 0.10, 1 / 3):
    c, d = 0.67e6 * (1 - e), 0.67e6 * (1 + e)
    Fj = expm(600 * np.array([[-240 / 1e5, 100 / 1e5, 100 / 1e5], [100 / c, -100 / c, 0], [100 / d, 0, -100 / d]]))
    h = np.array([1.0, 0, 0])
    rang = int(np.linalg.matrix_rank(np.array([h, h @ Fj, h @ Fj @ Fj])))
    D = np.array([0, 1.0, -1.0])
    sortie["jumeaux"].append({"ecart": r(100 * e, 0), "rang": rang, "difference": r((D @ np.linalg.inv(information(Fj, h, n)) @ D) ** 0.5, 1) if rang == 3 else None})
sortie["extinction_h"] = r(0.67e6 / 100 / 3600, 2)

# Beaucoup de journées, modèle juste.
X, z = simuler(vrai, 2030)
f = filtrer(vrai, z)
xl, ul = lisser(vrai, f)
dans = lambda x, u: 100 * (abs(x - X) < 1.96 * u[:, None])[6:].mean((0, 1))
sortie["filtre"] = {"erreur": rs(rms((f["x"] - X)[6:])), "bande": rs(1.96 * f["u"][-1]), "couv": rs(dans(f["x"], f["u"]), 1), "gain": rs(f["U"][-1][:, 0] / f["S"][-1]), "S": r(f["S"][-1])}
sortie["lissage"] = {"erreur": rs(rms((xl - X)[6:])), "bande_milieu": rs(1.96 * ul[72]), "couv": rs(dans(xl, ul), 1), "debut": [r(1.96 * f["u"][0, 1], 2), r(1.96 * ul[0, 1], 2)]}
seul, x = [], np.tile(M0, (N, 1))
for u in PHI:
    x = x @ F.T + B * u
    seul.append(x)
seul = np.array(seul)
sortie["modele_seul"] = {"erreur": rs(rms((seul - X)[6:])), "dernieres_8h": rs(rms((seul - X)[96:]))}


# Méthode simple : mur = (240 · air − 40 · dehors − chauffage) / 200, lissé sur une fenêtre choisie en connaissant la vérité.
def fenetre(y, w, pente):
    s = []
    for k in range(n):
        v = y[max(0, k - w + 1) : k + 1]
        t = np.arange(len(v)) - (len(v) - 1) / 2
        s.append(v.mean(0) + (t[-1] * (t @ v) / (t @ t) if pente and len(v) > 1 else 0))
    return np.array(s)


mur = (240 * z - PHI[:, None]) / 200
sortie["simple"] = {"brut_air": r(np.sqrt(((z - X[:, :, 0])[6:] ** 2).mean()))}
for nom, pente in (("moyenne", False), ("droite", True)):
    for quoi, y, i in (("air", z, 0), ("mur", mur, 1)):
        e = {w: np.sqrt(((fenetre(y, w, pente) - X[:, :, i])[6:] ** 2).mean()) for w in range(1, 25)}
        w = min(range(1, 25), key=lambda w: round(e[w], 6))
        sortie["simple"][f"{nom}_{quoi}"] = {"releves": w, "erreur": r(e[w])}

# Autre méthode simple, sans réglage : l’équation du mur seule, avec l’air lu ; départ, moyenne des trois premières valeurs de la formule.
garde = np.exp(-200 * 600 / 1.34e6)


def mene(z):
    x = [((240 * z - PHI[:, None]) / 200)[:3].mean(0)] * 3
    for k in range(3, n):
        x.append(garde * x[-1] + (1 - garde) * (z[k - 1] + z[k]) / 2)
    return np.array(x)


def duel(x, X):
    e = (x - X[:, :, 1]) ** 2
    return {"erreur": r(e[6:].mean() ** 0.5, 4), "de_1_a_3h": r(e[6:18].mean() ** 0.5, 4), "apres_3h": r(e[18:].mean() ** 0.5, 4)}


sortie["mene"] = {"garde": r(garde, 4), "filtre": duel(f["x"][:, :, 1], X), "mur": duel(mene(z), X)}
sortie["marge_mur"] = [{"h": h, "marge": r(1.96 * f["u"][6 * h - 1, 1], 4)} for h in (1, 2, 3, 4, 6, 24)]

# Innovations : somme des carrés réduits, corrélation d’un relevé au suivant, moyenne.
bornes = chi2.ppf([0.025, 0.975], n)
sortie["bornes"] = rs(bornes, 1)


def controles(f):
    e = f["nu"] / np.sqrt(f["S"])[:, None]
    s, N1 = (e**2).sum(0), len(e)
    bas, haut = chi2.ppf([0.025, 0.975], N1)
    return {"khi2": (s > bas) & (s < haut), "suite": abs((e[1:] * e[:-1]).sum(0) / s) < 1.96 / N1**0.5, "moyenne": abs(e.mean(0)) < 1.96 / N1**0.5}


def alertes(f, jours=1):
    """Part des séries où chaque contrôle sonne, en %, puis au moins un des trois ; les premiers `jours`."""
    c = controles({"nu": f["nu"][: n * jours], "S": f["S"][: n * jours]})
    return {**{k: r(100 * (1 - v.mean()), 2) for k, v in c.items()}, "un": r(100 * (1 - (c["khi2"] & c["suite"] & c["moyenne"]).mean()), 2)}


def vraisemblance(f):
    return -0.5 * (np.log(2 * np.pi * f["S"])[:, None] + f["nu"] ** 2 / f["S"][:, None]).sum(0)


# Réglage de Q par la vraisemblance des innovations : Q × alpha.
alphas = 10.0 ** np.r_[-2, np.arange(-14, 15) / 40, -1, 1]


def regler(z, X):
    fs = [filtrer(vrai, z, alpha=a) for a in alphas]
    i, q = np.array([vraisemblance(f) for f in fs]).argmax(0), np.arange(N)
    e = np.array([((f["x"] - X)[6:] ** 2).mean(0) for f in fs])
    couv = np.array([(abs(f["x"] - X) < 1.96 * f["u"][:, None])[6:, :, 1].mean(0) for f in fs])
    k2 = np.array([controles(f)["khi2"] for f in fs])
    return alphas[i], np.sqrt(e[i, q].mean(0)), np.sqrt(e.mean(1)), 100 * couv[i, q].mean(), 100 * k2[i, q].mean()


a, regle, tous, _, _ = regler(z, X)
sortie["reglage"] = {"alpha": rs(np.quantile(a, [0.05, 0.5, 0.95]), 2), "part_07_14": r(100 * ((a > 0.7) & (a < 1.4)).mean(), 2), "erreur": rs(regle), "meilleur_mur": r(tous[:, 1].min()), "mur_dix_fois_moins": r(tous[-2, 1]), "mur_cent_fois_moins": r(tous[0, 1]), "mur_dix_fois_plus": r(tous[-1, 1])}
qm = np.r_[1e-4, 0.15 * 2.0 ** (np.arange(-20, 9) / 4)]
i = np.array([vraisemblance(filtrer(modele(qm=q), z)) for q in qm]).argmax(0)
sortie["bruit_mur_seul"] = {"au_plus_petit": r(100 * (i == 0).mean(), 2), "sous_030": r(100 * (qm[i] < 0.299).mean(), 2), "quantile_95": r(np.quantile(qm[i], 0.95), 3)}
sortie["suite_selon_q"] = []
for a in (0.1, 1, 10, 100):
    g = filtrer(vrai, z, alpha=a)
    e = g["nu"] / np.sqrt(g["S"])[:, None]
    sortie["suite_selon_q"].append({"alpha": a, "suite": r(((e[1:] * e[:-1]).sum(0) / (e**2).sum(0)).mean(), 2)})

# Fautes : ce que voient les contrôles, et ce que vaut le mur.
sortie["fautes"] = []
for nom, ech, biais in (("juste", 200, 0), ("thermometre", 200, 0.5), ("echange150", 150, 0), ("echange300", 300, 0)):
    X, z = simuler(modele(ech), 2031)
    f = filtrer(vrai, z + biais)
    c, lx = controles(f), lisser(vrai, f)
    sortie["fautes"].append({"cas": nom, **{k: r(100 * v.mean(), 2) for k, v in c.items()}, "un_au_moins": r(100 * (1 - (c["khi2"] & c["suite"] & c["moyenne"]).mean()), 2), "couv": rs(dans(f["x"], f["u"]), 2), "couv_lisse_mur": r(dans(*lx)[1], 2), "ecart_8h": rs((f["x"] - X)[47].mean(0), 2), "mur": duel(f["x"][:, :, 1], X)["erreur"], "mene": duel(mene(z + biais), X)["erreur"], "couv_mur_8h": r(100 * (abs(f["x"] - X) < 1.96 * f["u"][:, None])[47, :, 1].mean(), 2)})
    if ech == 150:
        a, _, _, couv, k2 = regler(z, X)
        sortie["faux_regle"] = {"alpha": r(np.median(a), 2), "couv_mur": r(couv, 1), "khi2": r(k2, 2)}

# Les mêmes fautes sur une semaine sans arrêt : quand sonnent les contrôles ? (pertes et température dehors exactement connues)
sortie["semaine"] = []
for nom, ech, biais in (("juste", 200, 0), ("thermometre", 200, 0.5), ("echange150", 150, 0), ("echange300", 300, 0)):
    g = filtrer(vrai, simuler(modele(ech), 2034, np.tile(PHI, 7))[1] + biais)
    sortie["semaine"] += [{"cas": nom, "jours": j, **alertes(g, j)} for j in (1, 3, 7)]

# La journée du programme de la leçon, avec 2 000 graines (de 0 à 1999) : mêmes tirages que code/kalman.py.
g = np.linalg.cholesky(Q)
t = np.array([np.random.default_rng(k).normal(size=3 * n) for k in range(N)])
x, X = np.full((N, 2), 20.0), []
for k in range(n):
    x = x @ F.T + B * PHI[k] + t[:, 2 * k : 2 * k + 2] @ g.T
    X.append(x[:, 0])
sortie["graines"] = alertes(filtrer(vrai, np.array(X) + 0.2 * t[:, 2 * n :].T))

# Relevés aberrants : 5 % des relevés décalés de 3 °C, dans un sens ou dans l’autre.
X, z = simuler(vrai, 2032)
rng = np.random.default_rng(2033)
z = z + (rng.random(z.shape) < 0.05) * rng.choice([-3.0, 3.0], z.shape)
sortie["aberrants"] = {nom: rs(rms((filtrer(vrai, z, **o)["x"] - X)[6:]), 2) for nom, o in (("ignores", {}), ("variance_totale", {"R": R + 0.45}), ("limite", {"borne": 1.5}))}

# La journée de la leçon (graine 2028), pour les images : mêmes tirages que code/kalman.py.
rng, x, X = np.random.default_rng(2028), np.array([20.0, 20.0]), []
for u in PHI:
    x = F @ x + B * u + np.linalg.cholesky(Q) @ rng.normal(size=2)
    X.append(x)
X = np.array(X)[:, None]
z = X[:, :, 0] + rng.normal(0, 0.2, (n, 1))
f = filtrer(vrai, z)
xl, ul = lisser(vrai, f)
s = {"z": z[:, 0], "air": X[:, 0, 0], "mur": X[:, 0, 1], "x_air": f["x"][:, 0, 0], "x_mur": f["x"][:, 0, 1], "u_mur": f["u"][:, 1], "l_mur": xl[:, 0, 1], "ul_mur": ul[:, 1], "seul_mur": seul[:, 0, 1], "e": f["nu"][:, 0] / np.sqrt(f["S"])}
sortie["journee"] = {k: rs(v, 2) for k, v in s.items()}
e = s["e"]
sortie["courbe_vraisemblance"] = [[r(a, 4), r(vraisemblance(filtrer(vrai, z, alpha=a))[0], 1)] for a in 10.0 ** (np.arange(-8, 9) / 8)]
sortie["jour"] = {"khi2": r((e**2).sum(), 1), "suite": r((e[1:] * e[:-1]).sum() / (e**2).sum(), 2)}
etape = lambda k: {"p": rs(f["p"][k, 0], 2), "U": rs(f["U"][k]), "z": r(z[k, 0], 2), "K": rs(f["U"][k][:, 0] / f["S"][k]), "x": rs(f["x"][k, 0], 2), "u": rs(f["u"][k])}
sortie["premier"] = etape(0)

# Simulateur : douze heures, chauffage 600 PHI, fenêtre ouverte (800 PHI perdus) de 4 h à 5 h, ignorée du filtre.
T = np.random.default_rng(2026).normal(size=(72, 3)).round(2)
G, x, X = np.linalg.cholesky(Q), np.array([20.0, 20.0]), []
for k in range(72):
    x = F @ x + B * (800 - 800 * (24 <= k < 30)) + G @ T[k, :2]
    X.append(x)
X = np.array(X)
zs = X[:, 0] + 0.2 * T[:, 2]
sortie["tirages"], sortie["simulateur"] = [rs(t, 2) for t in T], []
for qf in (0.1, 1, 10):
    for sz in (0.02, 0.2, 2):
        U = solve_discrete_are(F.T, H[:, None], Q * qf**2, np.array([[sz**2]]))
        K, x, s = U[:, 0] / (U[0, 0] + sz**2), np.array([20.0, 20.0]), []
        for y in zs:
            p = F @ x + B * 800
            x = p + K * (y - p[0])
            s.append(x)
        s = np.array(s)[:, 0]
        ec = lambda a: r(np.sqrt(((s - a) ** 2).mean()))
        avant, pendant = (r(np.sqrt(((s - X[:, 0])[q] ** 2).mean()), 4) for q in (slice(0, 24), slice(24, 30)))
        sortie["simulateur"].append({"avant": avant, "pendant": pendant, "modele": qf, "mesure": sz, "K": rs(K, 4), "bande": r(1.96 * (U[0, 0] * sz**2 / (U[0, 0] + sz**2)) ** 0.5), "au_modele": ec(20), "a_la_mesure": ec(zs), "au_vrai": ec(X[:, 0]), "a_5h": r(s[29])})

print(json.dumps(sortie, ensure_ascii=False, indent=1))
