"""Valeurs de référence de la leçon « Propager des incertitudes dans une simulation » : simulateurs et nombres des cartes.

Écrites dans src/lib/simulateurs/references/propager-des-incertitudes.json par :
node scripts/verifier-code.mjs --ecrire propager-des-incertitudes
Autre méthode que celle du site : quantiles et moyennes calculés avec la loi exacte ou par intégration, sans tirage.
Seule exception, « tirages » : les 10 000 factures de code/14-tirages.py, reprises pour les images 14, 15 et 17,
et le petit essai de la carte « erreur d’un quantile », avec une autre graine.
"""
import json
from math import comb

import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq
from scipy.special import eval_hermitenorm
from scipy.stats import norm

E = 720 * 0.2 / 1000


def bill(G, Td, Q):
    return E * max(0.0, G * (20 - Td) - Q)


table = []
for e in (5, 10, 20):
    for Q in (0, 200, 300):
        b = [bill(40 * (1 + s * e / 100), 5, Q) for s in (-1, 0, 1)]
        table.append(dict(e=e, Q=Q, factures=[round(v, 2) for v in b], relatif=round(100 * (b[2] / b[1] - 1), 2)))

noeuds, poids = np.polynomial.hermite_e.hermegauss(4)
poids = poids / poids.sum()
methodes = []
for mois, Td, Q in ((1, 5, 200), (4, 14, 250)):
    for e in (5, 10, 20):
        u = 0.4 * e
        f = lambda z: bill(40 + u * z, Td, Q)
        seuil = (Q / (20 - Td) - 40) / u
        a = E * (20 - Td) * u
        methodes.append(dict(
            mois=mois, e=e, q=[round(f(-1.959964), 3), round(f(1.959964), 3)], part=round(float(norm.sf(seuil)), 4),
            moyenne=round(float(a * (norm.pdf(seuil) - seuil * norm.sf(seuil))), 4),
            coefficients=[round(float(sum(w * f(x) * eval_hermitenorm(k, x) for x, w in zip(noeuds, poids))) / [1, 1, 2, 6][k], 5) + 0.0 for k in range(4)],
        ))


def duree(G):
    """Durée (h) de 8 à 18 °C, par intégration pas à pas de l’équation de la pièce ; None si 18 °C n’est jamais atteint."""
    fin = lambda t, y: y[0] - 18
    fin.terminal = True
    s = solve_ivp(lambda t, y: [(600 - G * (y[0] - 5)) / 400], (0, 200), [8.0], events=fin, rtol=1e-9, atol=1e-9)
    return round(float(s.t_events[0][0]), 2) if len(s.t_events[0]) else None


exacte = lambda G: 400 / G * np.log((600 / G - 3) / (600 / G - 13))
m = quad(lambda x: exacte(40 + 4 * x) / 2, -1, 1)[0]
v = quad(lambda x: exacte(40 + 4 * x) ** 2 / 2, -1, 1)[0] - m * m

qs = (100 + (np.arange(200) + 0.5))[:, None]
ts = norm.ppf((np.arange(1000) + 0.5) / 1000, 5, 1.5)[None, :]


def sous(b, u=4.0):
    """Probabilité qu’une facture de janvier soit au plus b, avec les trois entrées incertaines."""
    return float(np.mean(norm.cdf(((b / E + qs) / (20 - ts) - 40) / u)))


def sous_fixe(b, G):
    """La même, quand G est connue."""
    return float(np.mean(norm.sf((15 - (b / E + qs) / G) / 1.5)))


quantile = lambda p, u=4.0: round(brentq(lambda b: sous(b, u) - p, 1, 200, xtol=1e-3), 1)


def risque_Q(Q, G=44):
    """Risque (%) de dépasser 80 € quand G et la chaleur gratuite Q sont fixes : seule la météo varie."""
    return round(100 * float(norm.cdf((20 - (80 / E + Q) / G - 5) / 1.5)), 2)


def avril(n):
    """Facture moyenne d’avril (€) avec n points de Gauss de la loi normale."""
    z, w = np.polynomial.hermite_e.hermegauss(n)
    return float(np.sum(w / w.sum() * E * np.maximum(0, (40 + 4 * z) * 6 - 250)))


def plante_q(rho, p):
    """Quantile exact de la température à 8 h : 5 + 15 e^(−36 000 G/C) ≤ T équivaut à G − cC ≥ 0, une loi normale."""
    def part(T):
        c = -np.log((T - 5) / 15) / 36000
        a, b = 4.0, 0.144e6 * c
        return norm.cdf((40 - 1.44e6 * c) / np.sqrt(a * a + b * b - 2 * rho * a * b)) - p
    return round(brentq(part, 6, 15), 2)


def tirer(n, graine):
    """Factures de janvier triées, avec les tirages de code/14-tirages.py."""
    h = np.random.default_rng(graine)
    G, Q, T_d = h.normal(40, 4, n), h.uniform(100, 300, n), h.normal(5, 1.5, n)
    return np.sort(0.144 * np.maximum(0, G * (20 - T_d) - Q))


def marge(b, p=0.975):
    """Rangs et valeurs qui encadrent le quantile p à 95 %."""
    n = len(b)
    d = 1.96 * np.sqrt(n * p * (1 - p))
    rangs = [round(n * p - d), round(n * p), round(n * p + d)]
    return dict(rangs=rangs, euros=[round(float(b[k - 1]), 1) for k in rangs])


grand, essai = tirer(10_000, 2026), tirer(1_000, 2027)
vrai_avril = methodes[4]["moyenne"]
tirages = dict(
    histogramme=np.histogram(grand, bins=60, range=(0, 120))[0].tolist(),
    rang=9651, traits=[round(float(v), 2) for v in grand[9650:9850]],
    grand=marge(grand), essai=marge(essai), plus80=round(float(np.mean(grand > 80)), 3),
)
cartes = dict(
    risque_Q=[[Q, risque_Q(Q)] for Q in (100, 200, 300)],
    avril=[[n, round(avril(n), 3), round(100 * abs(avril(n) / vrai_avril - 1), 1)] for n in range(4, 21)],
    plante_q=[[r, plante_q(r, 0.025), plante_q(r, 0.975)] for r in (0, 0.9)],
    duree=[[G, duree(G)] for G in (32, 36, 40, 44, 48)],
    pente_duree=round(float(4 * (exacte(40.001) - exacte(39.999)) / 0.002), 2),
    jamais=round(float(norm.sf((600 / 13 - 40) / 4)), 4),
    uniforme=[round(float(m), 4), round(float(v**0.5), 4)],
    q=[quantile(p) for p in (0.025, 0.5, 0.975)],
    q5=[quantile(p, 2.0) for p in (0.025, 0.975)],
    plus80=[round(1 - sous(80), 3)] + [round(1 - sous_fixe(80, g), 3) for g in (36, 40, 44)],
    termes=[[d, comb(d + 3, 3), 4**d] for d in (1, 3, 10, 20)],
    plante=[round(float(15 / np.e * 0.1 * (2 - 2 * r) ** 0.5), 2) for r in (0, 0.9)],
    produit=[round(float(100 * 0.1 * (2 + 2 * r) ** 0.5), 1) for r in (0, 0.9)],
)
print(json.dumps(dict(table=table, methodes=methodes, cartes=cartes, tirages=tirages), ensure_ascii=False))
