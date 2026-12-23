"""Valeurs de référence des simulateurs de la leçon « Des bilans aux équations locales ».

Écrites dans src/lib/simulateurs/references/bilans-locaux.json par :
node scripts/verifier-code.mjs --ecrire bilans-locaux
Autres méthodes que celles du site : le mur est résolu par une série de cosinus (solution exacte de l’équation de la
chaleur, flux imposés aux deux faces), sans tranches ni pas de temps ; la bouffée est transportée et étalée par Fourier.
"""
import json

import numpy as np

L, S, LAM, RC = 0.2, 20.0, 1.6, 2e6
ALPHA = LAM / RC


def moyenne_cos(k, a, b):
    """Moyenne de cos(kx) entre a et b."""
    return (np.sin(k * b) - np.sin(k * a)) / (k * (b - a))


def mur(e, s, q, h):
    t = h * 3600.0
    n = np.arange(1, 4001)
    k = n * np.pi / L
    pousse = e - s * (-1.0) ** n + q * moyenne_cos(k, 0.09, 0.11)
    ampl = 2 * pousse / (RC * S * L) * (1 - np.exp(-ALPHA * k**2 * t)) / (ALPHA * k**2)
    base = 20 + (e - s + q) * t / (RC * S * L)
    return [round(float(base + np.sum(ampl * moyenne_cos(k, a, b))), 4) for a, b in ((0, 0.01), (0.09, 0.11), (0.19, 0.2))]


def bouffee(v, a, t):
    n, large = 4096, 64.0
    x = np.arange(n) * large / n
    k = 2 * np.pi * np.fft.fftfreq(n, large / n)
    depart = 10 * np.exp(-((x - 2 - 16) ** 2) / (2 * 0.3**2))  # décalé de 16 m : le bord reste loin
    fin = np.fft.ifft(np.fft.fft(depart) * np.exp(-(a * k**2 + 1j * v * k) * t)).real
    return [round(float(fin[round((p + 16) * n / large)]), 7) + 0.0 for p in (4, 6, 7, 8)]


print(json.dumps({
    "mur": [dict(e=e, s=s, q=q, h=h, T=mur(e, s, q, h)) for e in (0, 1200, 2400) for s in (0, 1200, 2400) for q in (0, 1200, 2400) for h in (1, 6)],
    "bouffee": [dict(v=v, a=a, t=t, T=bouffee(v, a, t)) for v in (0.05, 0.1, 0.2) for a in (0.000019, 0.005, 0.01) for t in (10, 25)],
}, indent=1))
