"""Valeurs de référence de la leçon « Électromagnétisme ».

Écrites dans src/lib/simulateurs/references/electromagnetisme.json par :
node scripts/verifier-code.mjs --ecrire electromagnetisme
Autres méthodes que celles du site et des programmes : le champ est l’opposé du gradient du potentiel (dérivée par pas
complexe) ; le flux à travers un cube vient des angles solides ; la vitesse de la bosse vient de la relation de
dispersion du schéma de Yee, appliquée au spectre de la bosse, sans avancer pas à pas.
"""
import json

import numpy as np
from scipy.special import ellipe, ellipk

eps0, mu0 = 8.8541878188e-12, 1.25663706127e-6
c = 1 / np.sqrt(eps0 * mu0)
k = 1 / (4 * np.pi * eps0)
r = lambda v, n=1: round(float(v), n) + 0.0


def champ(charges, X, Y):
    V = lambda x, y: sum(k * q / np.sqrt((x - a) ** 2 + y**2) for q, a in charges)
    h = 1e-30
    return -V(X + 1j * h, Y).imag / h, -V(X, Y + 1j * h).imag / h


def flux_cube(q, x, y, z, a=1.0):
    def face(d, u, v):  # angle solide d’une face, vue de la charge, par rectangles d’un coin
        g = lambda p, s: np.arctan(p * s / (d * np.sqrt(d * d + p * p + s * s)))
        return sum(s * t * g(s * a - u, t * a - v) for s in (1, -1) for t in (1, -1))
    faces = sum(face(a - s * p, u, v) for p, u, v in ((x, y, z), (y, z, x), (z, x, y)) for s in (1, -1))
    return q / eps0 * faces / (4 * np.pi)


def vitesse(Co, w, dx=0.01, T=20e-9):
    dt = Co * dx / c
    n = round(T / dt)
    K = np.linspace(0, np.pi / dx, 40001)
    omega = 2 / dt * np.arcsin(np.minimum(Co * np.sin(K * dx / 2), 1))  # min : un arrondi peut dépasser 1
    poids = np.exp(-((K * w / 2) ** 2))
    forme = lambda s: np.sum(poids * np.cos(K * s - omega * n * dt))
    m = round(c * T / dx) * dx
    grille = m + dx * np.arange(-30, 31)
    f = np.array([forme(s) for s in grille])
    i = int(np.argmax(f))
    a, b, d = f[i - 1 : i + 2]
    return (grille[i] + dx * (a - d) / (a - 2 * b + d) / 2) / (n * dt)


def ralenti(N, Co):
    t = 2 * np.pi / N
    return 2 * np.arcsin(min(Co * np.sin(t / 2), 1)) / (Co * t)


charges = []
for signes in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
    for ecart in (6, 8, 12):
        for P in ((0, 0), (0, 4), (6, 4), (6, 0)):
            if P[1] == 0 and P[0] == ecart / 2:
                continue
            E = champ([(signes[0] * 1e-9, -ecart / 200), (signes[1] * 1e-9, ecart / 200)], P[0] / 100, P[1] / 100)
            charges.append(dict(signes=signes, ecart=ecart, P=P, E=[r(v) for v in E]))
def bouts(a, l):
    """Part de l’inductance qui reste quand la bobine est courte : formule de Lorenz pour une nappe de courant (Rosa et Cohen, 1908, formule 57)."""
    m = 4 * a * a / (4 * a * a + l * l)
    return 4 / (3 * np.pi * np.sqrt(1 - m)) * ((1 - m) / m * ellipk(m) - (1 - 2 * m) / m * ellipe(m) - np.sqrt(m))


proton, m_p = 1.602176634e-19, 1.67262192595e-27
print(json.dumps(dict(
    c=r(c, 0),
    unCharge=[dict(cm=d, E=r(k * 1e-9 / (d / 100) ** 2)) for d in (5, 10, 20)],
    charges=charges,
    flux=dict(attendu=r(1e-9 / eps0), cube=[r(flux_cube(1e-9, *P)) for P in ((0, 0, 0), (0.5, 0.3, 0), (1.5, 0.3, 0))]),
    somme=r(np.hypot(1, 1) * k * 1e-9 / 0.1**2, 0),
    fil=dict(mA=r(1e6 * mu0 * 1e-3 / (2 * np.pi * 0.1), 4), microtesla=r(1e6 * mu0 * 10 / (2 * np.pi * 0.1), 3), circulation=r(1e6 * mu0 * 10, 3)),
    proton=dict(force=r(1e14 * proton * 1e6 * 0.1, 3), rayonCm=r(100 * m_p * 1e6 / (proton * 0.1), 2)),
    boucle=dict(volts=r(50 * 0.2 * 0.01 / 0.1, 3)),
    bobine=dict(exces=r(100 / bouts(np.sqrt(1e-3 / np.pi), 0.1) - 100), mH=r(1e3 * mu0 * 1000**2 * 1e-3 / 0.1, 2), courte=r(1e3 * mu0 * 1000**2 * 1e-3 / 0.1 * bouts(np.sqrt(1e-3 / np.pi), 0.1))),
    plaques=dict(pente=r(1e-3 / (eps0 * 0.01) / 1e10, 2)),
    vitesses=[dict(w=w, Co=Co, v=r(vitesse(Co, w) / 1e6)) for w in (0.1, 0.03) for Co in (1, 0.5)],
    ralentis=[dict(N=N, Co=Co, part=r(ralenti(N, Co), 4)) for N in (10, 20) for Co in (1, 0.9, 0.5)],
    nappe=r(mu0 * c / 2),
    questions=dict(lune=r(3.84e8 / c, 2), trois=r(ralenti(3, 0.5), 3), B1=r(1e6 / c, 4)),
    trajets=dict(ms300km=r(3e5 / c * 1e3, 3), ns1m=r(1e9 / c, 2), lambda100MHz=r(c / 1e8, 3)),
), indent=1))
