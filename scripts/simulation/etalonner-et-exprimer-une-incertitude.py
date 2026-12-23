"""Valeurs de référence de la leçon « Étalonner et exprimer une incertitude » : simulateurs et nombres des cartes.

Écrites dans src/lib/simulateurs/references/etalonner-et-exprimer-une-incertitude.json par :
node scripts/verifier-code.mjs --ecrire etalonner-et-exprimer-une-incertitude
Autre méthode que celle du site : les écarts types des lois rectangulaires sont intégrés, la droite vient de scipy, et la loi de
l’erreur totale est calculée en convoluant les densités, sans tirage.
"""
import json

import numpy as np
from scipy.stats import linregress, norm, t as student

g = np.random.default_rng(2026)
T = np.arange(10, 31, 2.5)
x = np.round(0.10 + 1.01 * T + g.normal(0, 0.04, 9), 2)
ecarte = np.round(20 + g.normal(0, 0.10, 10), 2)  # premier tirage, écarté : trop calme (la carte « évaluation de type A » le dit)
L = np.round(20 + np.random.default_rng(2027).normal(0, 0.10, 10), 2)  # graine propre, pour ne pas reprendre le bruit de l’étalonnage
f = linregress(T, x)
a, b = f.intercept, f.slope
res = x - a - b * T
s = float(np.sqrt(np.sum(res**2) / 7))
sb = float(np.std(L, ddof=1))
q = 330 / 1024


def rect(h):
    """Écart type d’une loi rectangulaire de demi-largeur h, par intégration (points milieux)."""
    if h < 1e-12:
        return 0.0
    v = (np.arange(200000) + 0.5) / 200000 * 2 * h - h
    return float(np.sqrt(np.mean(v**2)))


u_droite = s / 3 / b
capteurs = {1: [rect(1)], 2: [rect(0.5)], 3: [0.05, u_droite, rect(0.1)]}
autres = [rect(0.05), rect(0.025)]
budget = []
for c, lu in capteurs.items():
    for n in (1, 4, 100):
        for bits in (10, 12, 16):
            blocs = [lu, [sb / n**0.5], [rect(165 / 2**bits)], autres]
            var = [sum(v * v for v in z) for z in blocs]
            budget.append(dict(capteur=c, n=n, bits=bits, u=[round(v**0.5, 5) for v in var], total=round(sum(var) ** 0.5, 5)))


def pont(t):
    R = 1000 * (1 + 3.9083e-3 * t - 5.775e-7 * t * t)
    return 3.3 * R / (1000 + R)


domaine = []
for k, (d0, d1) in enumerate(((10, 30), (0, 50), (0, 100)), 1):
    p = np.linspace(d0, d1, 9)
    m = linregress(p, pont(p))
    for te in (20, 40, 60, 100):
        domaine.append(dict(domaine=k, T=te, erreur=round(float((pont(te) - m.intercept) / m.slope - te), 4)))


def marge(capteur, bruit, d=3):
    """U = 2 · u_c, pour une lecture à 10 bits."""
    return round(float(2 * np.sqrt(sum(v * v for v in [*capteur, bruit, rect(q / 2), *autres]))), d)


pire = []
for d0, d1 in ((10, 30), (0, 50), (0, 100)):
    p, fin = np.linspace(d0, d1, 9), np.linspace(d0, d1, 100001)
    m = linregress(p, pont(p))
    pire.append(round(float(np.max(np.abs((pont(fin) - m.intercept) / m.slope - fin))), 3))

# Couverture : densité de l’erreur totale, obtenue par convolution sur une grille.
dx = 0.0005
z = np.arange(-6000, 6001) * dx


def densite(rects, u_normale):
    d = norm.pdf(z, 0, u_normale)
    for h in rects:
        r = np.clip((h - np.abs(z)) / dx + 0.5, 0, 1)
        r /= r.sum()
        d = np.fft.fftshift(np.fft.irfft(np.fft.rfft(np.fft.ifftshift(d)) * np.fft.rfft(np.fft.ifftshift(r)), len(z)))
    return d / d.sum()


def couverture(d, U):
    return float(d[np.abs(z) <= U].sum())


def k95(d, u):
    c = np.array([couverture(d, k * u) for k in np.arange(1.5, 2.2, 0.01)])
    return round(float(np.arange(1.5, 2.2, 0.01)[np.argmax(c >= 0.95)]), 1)


u0, u1 = budget[0]["total"], [v for v in budget if v["capteur"] == 3 and v["n"] == 1 and v["bits"] == 10][0]["total"]
d0 = densite([1, q / 2, 0.05, 0.025], sb)
d1 = densite([0.1, q / 2, 0.05, 0.025], float(np.hypot(np.hypot(0.05, u_droite), sb)))
Sxx = float(np.sum((T - 20) ** 2))
ua, ub = s * np.sqrt(1 / 9 + 400 / Sxx), s / np.sqrt(Sxx)
beta = np.radians(3)
cartes = dict(
    lectures=[float(v) for v in x], repetees=[float(v) for v in L], droite=[round(float(a), 4), round(float(b), 4), round(s, 4)],
    residus=[round(float(v), 3) for v in res], corrige=round(float((20.3 - a) / b), 3),
    ab=[round(float(ua), 4), round(float(ub), 5), round(float(-20 / np.sqrt(400 + Sxx / 9)), 3), round(float(np.hypot(ua, 20 * ub) / b), 4), round(u_droite, 4)],
    bruit=[round(sb, 4), round(sb / 10**0.5, 4)],
    U=[round(2 * u0, 2), round(2 * u1, 2)], liberte=round(u1**4 / (sb**4 / 9 + u_droite**4 / 7)),
    couverture=[round(couverture(d0, 2 * u0), 3), round(couverture(d1, 2 * u1), 3)], k95=[k95(d0, u0), k95(d1, u1)],
    student=[[n, round(float(student.ppf(0.975, n - 1)), 2), round(float(1 - 2 * student.sf(2, n - 1)), 2)] for n in (3, 5, 10, 30)],
    chauffage=[round(float(np.sqrt((15 * 2) ** 2 + (40 * 0.15) ** 2 + (40 * 0.3) ** 2)), 1)],
    # Marges selon les hypothèses : premier tirage ; dérive de 0, 0,1 et 0,3 °C ; capteur courant (σ = 0,4/3, lu à l’œil sur la fiche), avec sa part.
    premier=[round(float(np.std(ecarte, ddof=1)), 4), marge([0.05, u_droite, rect(0.1)], float(np.std(ecarte, ddof=1)))],
    derive=[marge([0.05, u_droite, rect(h)], sb) for h in (0, 0.1, 0.3)],
    courant=[marge([0.4 / 3], sb), round((0.4 / 3 / (marge([0.4 / 3], sb, 6) / 2)) ** 2, 3), *[round(float((v / (marge([0.4 / 3], sb, 6) / 2)) ** 2), 3) for v in (rect(q / 2), sb)]],
    pire=pire, lecture2025=round(float((218 * 330 / 1024 - 50 - a) / b), 3),
    lien=[round(float(np.corrcoef(res, L[:9])[0, 1]), 3)],
    # Angle normal de 3° : moyenne de cos = e^(−β²/2), moyenne de cos² = (1 + e^(−2β²))/2.
    regle=[round(float(1000 * (np.exp(-beta**2 / 2) - 1)), 2), round(float(1000 * np.sqrt((1 + np.exp(-2 * beta**2)) / 2 - np.exp(-beta**2))), 2)],
)
print(json.dumps(dict(budget=budget, domaine=domaine, cartes=cartes), ensure_ascii=False))
