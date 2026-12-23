"""Valeurs de référence du simulateur de la leçon « SVD, ACP et pseudo-inverse ».

La clé « plaque » sert au simulateur ; la clé « lecon » porte les nombres du texte qu’aucun programme affiché ne calcule.
Écrites dans src/lib/simulateurs/references/svd-et-acp.json par :
node scripts/verifier-code.mjs --ecrire svd-et-acp
Autre méthode que celle du site : image fabriquée par tableaux, et SVD de LAPACK (NumPy) au lieu des rotations de Jacobi.
"""
import json

import numpy as np

CHIFFRES = {5: "1111 1000 1000 1110 0001 0001 1110", 2: "0110 1001 0001 0010 0100 1000 1111", 4: "1001 1001 1001 1111 0001 0001 0001", 9: "0110 1001 1001 0111 0001 0001 0110"}
i, j = np.mgrid[0:28, 0:44]
texte = np.zeros((14, 36))  # les quatre chiffres, une case de modèle = 2 pixels
for n, c in enumerate((5, 2, 4, 9)):
    m = np.array([[int(b) for b in ligne] for ligne in CHIFFRES[c].split()])
    texte[:, 9 * n : 9 * n + 8] = np.kron(m, np.ones((2, 2)))

sortie = []
for angle in (0, 20):
    a = np.radians(angle)
    x, y = j + 0.5 - 22, i + 0.5 - 14
    px, py = np.cos(a) * x + np.sin(a) * y + 17, -np.sin(a) * x + np.cos(a) * y + 7
    bord = np.maximum(np.abs(px - 17) - 19, np.abs(py - 7) - 9)
    A = np.where(bord > 0, 0.2 + 0.01 * j + 0.25 * ((i + j) % 8 < 2), np.where(bord > -1, 0.7, 0.0))
    dans = (bord <= -1) & (px >= 0) & (px < 36) & (py >= 0) & (py < 14)
    A[dans] = texte[np.floor(py[dans]).astype(int), np.floor(px[dans]).astype(int)]
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    plaque = (A == 0) | (A == 1)
    faux = {}
    for k in range(1, 29):
        ecart = ((U[:, :k] * s[:k]) @ Vt[:k])[plaque] - 0.5
        faux[k] = int(np.sum((ecart >= 0) != (A[plaque] == 1)))
        assert np.abs(ecart).min() > 1e-6  # aucun pixel sur le seuil : le compte ne dépend pas de la machine
    part = 100 * np.cumsum(s**2) / np.sum(s**2)
    regle = {c: int(np.sum(part < c)) + 1 for c in (90, 95)}  # couches gardées par une règle en pourcentage
    sortie.append(dict(angle=angle, total=int(plaque.sum()), part=[round(float(v), 1) for v in part[:14]], regle=[[c, k, faux[k]] for c, k in regle.items()], s=[round(float(v), 6) for v in s[:12]], faux=list(faux.values())))

# --- Nombres de la leçon qui ne sortent d'aucun programme affiché ---
x, y = (v.ravel() for v in np.meshgrid(np.arange(40), np.arange(25)))  # m
t = np.arange(240) / 10  # h
cartes = np.array([np.exp(-x / 15), np.exp(-(((y - 2) / 5) ** 2)), np.exp(-((x - 39) ** 2 + (y - 12) ** 2) / 30), np.exp(-((x - 20) ** 2 + (y - 15) ** 2) / 4)])
horaires = np.array([3 * ((t > 6) & (t < 18)), 2 * np.exp(-(((t - 13) / 2) ** 2)), -2 * np.isin(np.floor(t), [8, 12, 17]), 0.2 * (np.floor(t) % 2)])


def centrer(M):
    return M - M.mean(axis=0)


def etirements(M):  # valeurs singulières du tableau centré, en °C
    return np.linalg.svd(centrer(M), compute_uv=False)


def bruit(graine, s=0.2):
    return np.random.default_rng(graine).normal(0, s, (240, 1000))


limite = 0.2 * (np.sqrt(240) + np.sqrt(1000) + 3)
vrai = horaires.T @ cartes
A = vrai + bruit(2026)  # les 18 °C de base ne changent rien une fois centrés
C = centrer(A)
U, s, Vt = np.linalg.svd(C, full_matrices=False)
A3 = (U[:, :3] * s[:3]) @ Vt[:3]
lecon = {"limite": round(float(limite), 2)}
lecon["ecart_sans_bruit"] = round(float(np.sqrt(np.mean((A3 - centrer(vrai)) ** 2))), 3)
b, sb, W = np.linalg.svd(A + 18, full_matrices=False)
lecon["non_centre"] = [round(float(sb[0])), round(float(100 * sb[0] ** 2 / np.sum(sb**2)), 1), round(float(np.abs(W[0]).min()), 3), round(float(np.abs(W[0]).max()), 3)]
# carte 16 : la carte v1, réglée au signe de la leçon, face aux cartes des causes
v1 = Vt[0] * np.sign(Vt[0][np.argmax(np.abs(Vt[0]))])
lecon["correlation_v1"] = [round(float(np.corrcoef(v1, c)[0, 1]), 2) for c in cartes[:3]]
lecon["correlation_chauffage"] = [round(float(np.corrcoef(cartes[0], c)[0, 1]), 2) + 0.0 for c in cartes[1:3]]
unites = (cartes[:3].T / np.linalg.norm(cartes[:3], axis=1))
signes = np.sign(Vt[range(3), np.argmax(np.abs(Vt[:3]), axis=1)])
lecon["v_en_causes"] = [[round(float(c), 2) for c in np.linalg.lstsq(unites, g * v, rcond=None)[0]] for g, v in zip(signes, Vt)]
# la machine : seule, puis cherchée au bon endroit et au bon moment
marche = np.floor(t) % 2 == 1
lecon["machine_seule"] = round(float(etirements(np.outer(horaires[3], cartes[3]))[0]), 1)
pres = (x - 20) ** 2 + (y - 15) ** 2 <= 4
m = (C - A3)[:, pres].mean(axis=1)
erreur = np.sqrt(m[marche].var(ddof=1) / marche.sum() + m[~marche].var(ddof=1) / (~marche).sum())
lecon["machine_cherchee"] = [int(pres.sum()), round(float(m[marche].mean() - m[~marche].mean()), 2), round(float(erreur), 3)]
# 200 tableaux de bruit pur, graines 0 à 199
maxima = [np.linalg.norm(bruit(g), 2) for g in range(200)]
lecon["bruit_pur"] = [round(float(min(maxima)), 1), round(float(max(maxima)), 1)]
# un capteur dix fois plus bruyant (2 °C) : 20 tirages, capteur et bruit tirés au hasard
quatre, part = [], []
for g in range(20):
    r = np.random.default_rng(g)
    M, c = A.copy(), r.integers(1000)
    M[:, c] = vrai[:, c] + r.normal(0, 2, 240)
    q, vt = np.linalg.svd(centrer(M), full_matrices=False)[1:]
    quatre.append(q[3])
    part.append(np.abs(vt[3, c]))
lecon["capteur_bruyant"] = [round(float(min(quatre)), 1), round(float(max(quatre)), 1), round(float(min(part)), 2)]
# une seule source de 2 °C, qui glisse de x = 5 m à x = 35 m entre 8 h et 18 h, à y = 12 m ; elle est éteinte le reste du temps
mobile = 2 * ((t >= 8) & (t <= 18))[:, None] * np.exp(-((x - (5 + 3 * (t[:, None] - 8))) ** 2 + (y - 12) ** 2) / 50)
q = etirements(mobile + bruit(2026))
lecon["source_mobile"] = [round(float(v), 1) for v in q[:7]]
lecon["source_mobile_motifs"] = int(np.sum(q > limite))
fixe = 2 * ((t >= 8) & (t <= 18))[:, None] * np.exp(-((x - 20) ** 2 + (y - 12) ** 2) / 50)
lecon["source_fixe_motifs"] = int(np.sum(etirements(fixe + bruit(2026)) > limite))

# carte 14, la station météo : température 2 °C, humidité 10 %, pression 5 hPa ; corrélation −0,8 entre les deux premières
def premiere(ecarts):
    S = np.array([[1, -0.8, 0], [-0.8, 1, 0], [0, 0, 1]]) * np.outer(ecarts, ecarts)
    w = np.linalg.eigvalsh(S)
    return round(float(100 * w[-1] / w.sum()), 2)


lecon["station"] = [premiere([2, 10, 5]), premiere([2, 10, 500]), premiere([1, 1, 1])]
# carte 24 : la petite direction disparaît dans AᵀA
B = np.array([[1, 1], [1e-8, 0], [0, 1e-8]])
lecon["rangs_carre"] = [int(np.linalg.matrix_rank(B)), int(np.linalg.matrix_rank(B.T @ B))]

print(json.dumps({"plaque": sortie, "lecon": lecon}))
