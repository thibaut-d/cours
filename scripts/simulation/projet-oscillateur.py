"""Valeurs de référence du simulateur de la leçon « Oscillateur mécanique amorti ».

Écrites dans src/lib/simulateurs/references/projet-oscillateur.json par :
node scripts/verifier-code.mjs --ecrire projet-oscillateur
"""
import json
import re
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path

import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import expm
from scipy.optimize import curve_fit

M, K, U, TR = 100, 1e6, 0.02, np.pi / 30


def etabli(c, n):
    """Sans formule : l’équation est intégrée, puis mouvement (mm) et force au sol (N) sont lus sur un tour."""
    w = n * TR
    fin = 36 * M / c
    t = fin + np.arange(64) / 64 * 2 * np.pi / w
    f = lambda t, u: [u[1], (U * w**2 * np.cos(w * t) - c * u[1] - K * u[0]) / M]
    x, v = solve_ivp(f, (0, t[-1]), [0, 0], method="DOP853", t_eval=t, rtol=1e-10, atol=1e-14).y
    taille = lambda y: abs(2 * np.mean(y * np.exp(-1j * w * t)))
    return 1000 * taille(x), taille(K * x + c * v)


def vitesse_variable(frottements, duree, arret=False):
    """Vitesse régulièrement variable, de 0 à 3 000 tr/min ou l’inverse : plus grand écart (mm) et plus grande force au sol (N)."""
    c, haut = np.array(frottements, float), 3000 * TR
    al, n = haut / duree, len(c)

    def f(t, u):
        angle, w, a = (haut * t - al * t**2 / 2, haut - al * t, -al) if arret else (al * t**2 / 2, al * t, al)
        F = U * (w**2 * np.cos(angle) + a * np.sin(angle))
        return np.concatenate([u[n:], (F - c * u[n:] - K * u[:n]) / M])

    Z = arret * U * haut**2 / (K - M * haut**2 + 1j * c * haut)  # l’arrêt part du régime établi
    t = np.linspace(0, duree, 10000 * duree + 1)
    y = solve_ivp(f, (0, duree), np.concatenate([Z.real, (1j * haut * Z).real]), method="DOP853", t_eval=t, rtol=1e-8, atol=1e-13).y
    return 1000 * abs(y[:n]).max(axis=1), abs(K * y[:n] + c[:, None] * y[n:]).max(axis=1)


def balayage(c, debut, fin):
    """Régime établi pour chaque vitesse entière, par un système linéaire : mouvement (mm) et force au sol (N)."""
    w = np.arange(debut, fin + 1) * TR
    S = 1j * w[:, None, None] * np.eye(2) - np.array([[0, 1], [-K / M, -c / M]])
    x, v = np.linalg.solve(S, (U * w**2 / M)[:, None, None] * np.array([[0], [1]]))[..., 0].T
    return 1000 * abs(x), abs(K * x + c * v)


def lacher(c, t):
    """Machine lâchée de 1 mm : position (mm) et vitesse (mm/s), par l’exponentielle de matrice."""
    return expm(t * np.array([[0, 1], [-K / M, -c / M]])) @ [1, 0]


def programme(nom, *changements):
    """Un programme de la leçon, avec une faute mise exprès : ce qu’il affiche, ligne par ligne, en nombres."""
    texte = (Path(__file__).parents[2] / "contenu/superieur/simulation/projet-oscillateur/code" / nom).read_text(encoding="utf-8")
    for avant, apres in changements:
        assert avant in texte, avant
        texte = texte.replace(avant, apres)
    with redirect_stdout(StringIO()) as sortie:
        exec(texte, {})
    return [[float(x) for x in re.findall(r"\d+\.?\d*", ligne)] for ligne in sortie.getvalue().splitlines()]


def ajustements(graine, essais=1000):
    """Essais de lâcher fabriqués, puis ajustés comme dans code/04-ajuster.py : moyenne, écart type, part des intervalles justes."""
    t = np.arange(250) / 500

    def modele(t, x0, k, c):
        a = c / (2 * M)
        b = np.sqrt(k / M - a**2)
        return x0 * np.exp(-a * t) * (np.cos(b * t) + a / b * np.sin(b * t))

    c, u = np.zeros((2, essais))
    for i, bruit in enumerate(np.random.default_rng(graine).normal(0, 0.03, (essais, 250))):
        q, V = curve_fit(modele, t, np.round(modele(t, 1, K, 1700) + bruit, 2), [1, 9.9e5, 1500])
        c[i], u[i] = q[2], 1.97 * np.sqrt(V[2, 2])
    return c.mean(), c.std(), 100 * np.mean(abs(c - 1700) <= u)


r = lambda v, d=4: round(float(v), d) + 0.0
sortie = {"etablis": [], "demarrages": [], "service": [], "sommets": [], "lachers": []}
for c in (2000, 3000, 5000, 7000, 12000):
    for n in (600, 950, 1350, 2000, 3000):
        x, F = etabli(c, n)
        sortie["etablis"].append({"c": c, "n": n, "x": r(x, 5), "F": r(F, 2)})
# Démarrages : le tableau de décision (bout faible de chaque marge) et l’effet de la durée. F : force au sol, quand la leçon la cite.
for duree, frottements in ((1, (2000, 4391, 5000)), (2, (1691, 2000, 2591, 4391, 5000, 6191, 10691)), (5, (4391,)), (10, (2000, 4391, 5000))):
    for c, x, F in zip(frottements, *vitesse_variable(frottements, duree)):
        sortie["demarrages"].append({"c": c, "duree": duree, "x": r(x)} | ({"F": r(F, 1)} if duree == 2 and c in (1691, 4391) else {}))
# Force au sol en service : le bout fort de chaque marge, jusqu’à 3 000 puis 2 000 tr/min.
for fin, frottements in ((3000, (1751, 2851, 5051, 6191, 7251, 12751)), (2000, (5051, 7251))):
    for c in frottements:
        sortie["service"].append({"c": c, "fin": fin, "F": r(balayage(c, 1500, fin)[1].max(), 1)})
for c in (1691, 2000, 4391):
    x = balayage(c, 1, 3000)[0]
    sortie["sommets"].append({"c": c, "n": int(x.argmax()) + 1, "x": r(x.max(), 5)})
# B, au bout faible : le pire mouvement pendant un arrêt en 10 s.
sortie["arret"] = {"c": 4391, "duree": 10, "x": r(vitesse_variable([4391], 10, arret=True)[0][0])}
# Frottements totaux où une limite est atteinte : 0,6 mm au démarrage, 500 N en service.
c = np.array([3400, 3450, 3500, 3550, 3600])
d = np.arange(6500, 6701, 50)
sortie["seuils"] = {"mouvement": r(np.interp(-0.6, -vitesse_variable(c, 2)[0], c), 0), "force": r(np.interp(500, [balayage(q, 1500, 3000)[1].max() for q in d], d), 0)}
# Fautes mises exprès dans les programmes de la leçon : vitesse, puis formule, RK4 et coup (mm) ; pas (ms) et erreur (µm).
sortie["fautes"] = {
    "balourd": programme("02-spectre.py", ("2000, 0.02, 0.001", "2000, 0.01, 0.001"))[1],
    "frottement": programme("02-spectre.py", ("- c * u[1]", "- c / 2 * u[1]"))[:2],
    "force_figee": [[q[0], r(q[2], 2)] for q in programme("01-rk4.py", ("f((i + 0.5) * h", "f(i * h"), ("f((i + 1) * h", "f(i * h"))[3:]],
}
sortie["ajustements"] = dict(zip(("moyenne", "ecart", "part"), (r(v, 1) for v in ajustements(2029))))
for c in (1700, 5000):
    for t in (0.02, 0.0315, 0.063, 0.2):
        x, v = lacher(c, t)
        sortie["lachers"].append({"c": c, "t": t, "x": r(x, 5), "v": r(v, 3)})
# Le premier essai de lâcher de la leçon (graine 2026), pour les images : le même tirage que code/04-ajuster.py.
bruit = np.random.default_rng(2026).normal(0, 0.03, 250)
sortie["essai"] = [r(lacher(1700, i / 500)[0] + e, 2) for i, e in enumerate(bruit)]
print(json.dumps(sortie, indent=1))
