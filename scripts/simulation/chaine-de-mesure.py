"""Valeurs de référence de la leçon « La chaîne de mesure » : simulateurs et nombres des cartes.

Écrites dans src/lib/simulateurs/references/chaine-de-mesure.json par :
node scripts/verifier-code.mjs --ecrire chaine-de-mesure
Autre méthode que celle du site : la moyenne et la variance d’une lecture arrondie sont calculées avec la loi normale, code par code,
sans tirage ; la sonde est suivie en résolvant son équation différentielle.
"""
import json

import numpy as np
from scipy.integrate import solve_ivp
from scipy.stats import norm


def lecture(T, bits, bruit):
    """Moyenne et variance d’une température affichée, quand la température vraie est T."""
    q = 330 / 2**bits
    if bruit == 0:
        return np.round((T + 50) / q) * q - 50, 0.0
    c = np.arange(np.floor((T + 50 - 9 * bruit) / q) - 1, np.ceil((T + 50 + 9 * bruit) / q) + 2)
    p = norm.cdf(((c + 0.5) * q - 50 - T) / bruit) - norm.cdf(((c - 0.5) * q - 50 - T) / bruit)
    x = c * q - 50
    m = np.sum(p * x)
    return m, np.sum(p * (x - m) ** 2)


detail = []
for bits in (10, 12, 14):
    for bruit in (0, 0.1, 0.3):
        for fs in (1, 10, 100):
            t = np.arange(120 * fs) / fs
            T = 20.3 + 0.1 * np.sin(2 * np.pi * t / 60)
            mv = np.array([lecture(x, bits, bruit) for x in T])
            y = mv[:, 0].reshape(120, fs).mean(axis=1)
            var = mv[:, 1].reshape(120, fs).sum(axis=1) / fs**2
            tm = t.reshape(120, fs).mean(axis=1)
            vrai = 20.3 + 0.1 * np.sin(2 * np.pi * tm / 60)
            a = [np.mean(y * g(2 * np.pi * tm / 60)) * 2 for g in (np.sin, np.cos)]
            detail.append(dict(bits=bits, bruit=bruit, fs=fs, plat=bool(np.ptp(y) < 1e-12 and bruit == 0), amplitude=round(float(np.hypot(*a)), 4), hasard=round(float(np.sqrt(2 * var.mean() / 120)), 4), ecart=round(float(np.sqrt(np.mean((y - vrai) ** 2 + var))), 4)))

sonde = []
for duree in (20, 50, 100):
    for tau in (5, 10, 20):
        for a in (0.05, 0.1, 0.2):
            s = solve_ivp(lambda t, y: (20 + a * t - y) / tau, (0, duree), [20.0], rtol=1e-10, atol=1e-10)
            sonde.append(dict(duree=duree, tau=tau, a=a, lue=round(float(s.y[0, -1]), 6)))

# Nombres des cartes
q = 330 / 1024
pt = lambda T: 1000 * (1 + 3.9083e-3 * T - 5.775e-7 * T * T)
div = lambda T: 3.3 * pt(T) / (1000 + pt(T))
i = 3.3 / (1000 + pt(20))
gain = lambda tau, f: 1 / np.sqrt(1 + (2 * np.pi * f * tau) ** 2)
rsb = 0.1 / np.sqrt(2) / 0.1
cartes = dict(
    code=[round((k * q) - 50, 2) for k in (217.5, 218, 218.5)],
    platine=[round(pt(20), 1), round(div(0), 3), round(div(20), 3), round(1000 * (div(20.5) - div(19.5)), 2)],
    chauffe=[round(1000 * i, 2), round(1000 * i * i * pt(20), 2)],
    thermique_uV=round(1e6 * np.sqrt(4 * 1.380649e-23 * 293.15 * 1e4 * 1e4), 2),
    rsb=[round(rsb, 2), round(rsb**2, 2), round(20 * np.log10(rsb), 1), round(10 * np.log10(100 * rsb**2), 1)],
    total=[round(float(np.hypot(0.1, 330 / 2**b / np.sqrt(12))), 3) for b in (8, 10, 12, 14, 16)],
    pas=[round(330 / 2**b, 3) for b in (8, 10, 12, 14, 16)],
    gains=[round(float(gain(10, 1 / T)), 2) for T in (600, 60, 20)],
    filtre=[round(float(gain(1, 50)), 4), round(float(gain(1, 1 / 60)), 3)],
    coupure=round(1 / (2 * np.pi * 10), 4),
    echelon=[round(30 - 10 * np.exp(-t / 10), 1) for t in (10, 23, 30)],
)
# Dispersion d’une lecture à 10 bits, bruit de 0,1 °C, quand la température ne bouge pas : trois places, puis les extrêmes
case = [lecture(T, 10, 0.1)[1] ** 0.5 for T in np.linspace(218 * q - 50, 218.5 * q - 50, 201)]
cartes["fixe"] = [round(float(lecture(T, 10, 0.1)[1] ** 0.5), 5) for T in (20.25, 20.30, 20.415)]
cartes["fixe_bornes"] = [round(float(min(case)), 3), round(float(max(case)), 3)]


def dose(n, essais):
    """Erreur totale (en pas) de la moyenne de n lectures, en moyenne quadratique sur la place du signal."""
    c = np.arange(-12, 14)[:, None]
    x = (np.arange(200) + 0.5)[None, :] / 200
    sortie = []
    for s in essais:
        p = norm.cdf((c + 0.5 - x) / s) - norm.cdf((c - 0.5 - x) / s)
        m = (p * c).sum(0)
        sortie.append(float(np.sqrt(np.mean((m - x[0]) ** 2 + (p * (c - m) ** 2).sum(0) / n))))
    return sortie


bruits = np.arange(0.2, 0.8, 0.005)
cartes["dose"] = [dict(n=n, meilleur=round(float(bruits[np.argmin(dose(n, bruits))]), 3), erreur=round(min(dose(n, bruits)), 4), deux_tiers=round(dose(n, [2 / 3])[0], 4)) for n in (100, 10_000)]
print(json.dumps(dict(detail=detail, sonde=sonde, cartes=cartes), ensure_ascii=False))
