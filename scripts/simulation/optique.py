"""Valeurs de référence de la leçon « Optique, du rayon à l’onde ».

Écrites dans src/lib/simulateurs/references/optique.json par :
node scripts/verifier-code.mjs --ecrire optique
Autres méthodes que celles du site, qui additionne de petites ondes. Ici : sinus cardinal pour la fente, intégrales de
Fresnel pour le critère, fonctions de Bessel pour l’ouverture ronde, et transformée de Fourier d’une pupille en image
(FFT à deux dimensions) pour contrôler la tache défocalisée.
"""
import json

import numpy as np
from scipy.special import fresnel, j0, j1, jn_zeros

f, Z0, p, lam = 25.0, 300.0, 3.45e-3, 550e-6
zi = 1 / (1 / f - 1 / Z0)
r6 = lambda v: round(float(v), 6) + 0.0


def flou(N, Z):
    return 1e3 * f / N * zi * abs(1 / Z - 1 / Z0)


def cumul(y, x):
    return np.concatenate([[0], np.cumsum((y[1:] + y[:-1]) / 2 * np.diff(x))])


def demi_tache(N, Z, pas=0.01, part=0.5, bout=40):
    D = f / N
    b = np.pi * D * D / (4 * lam) * (1 / Z - 1 / Z0)
    t, w = np.polynomial.legendre.leggauss(80)
    t, w = (t + 1) / 2, w / 2
    q = np.arange(0, bout, pas)
    U = (j0(np.outer(q, t)) * 2 * t * w * np.exp(1j * b * t**2)).sum(1)
    return 2e3 * np.interp(2 * part, cumul(abs(U) ** 2 * q, q), q) * lam * zi / (np.pi * D)


def demi_tache_fft(N, Z, n=1024, R=50):
    D = f / N
    b = np.pi * D * D / (4 * lam) * (1 / Z - 1 / Z0)
    k = np.arange(n) - n // 2
    d2 = (k[:, None] ** 2 + k**2) / R**2
    I = abs(np.fft.fftshift(np.fft.fft2(np.where(d2 <= 1, np.exp(1j * b * d2), 0)))) ** 2
    rayon = np.hypot(k[:, None], k).ravel()
    ordre = np.argsort(rayon)
    E = np.cumsum(I.ravel()[ordre]) / I.sum()
    cases = np.interp(0.5, E, np.arange(1, E.size + 1))  # nombre de cases du disque
    return 2e3 * np.sqrt(cases / np.pi) * 2 * R / n * lam * zi / D


def demi_fente(F):
    x = np.linspace(0, 3 + 1 / F, 20001)
    k = np.sqrt(8 * F)
    (S1, C1), (S2, C2) = fresnel((x + 0.5) * k), fresnel((x - 0.5) * k)
    return 2 * np.interp(0.25, cumul(((C1 - C2) ** 2 + (S1 - S2) ** 2) / 2, x), x)


u = np.linspace(0, 1, 20001)
onde = np.interp(0.25, cumul(np.sinc(u) ** 2, u), u) * 2  # en λ·L/a
essais = [0.02, 0.05, 0.1, 0.25, 0.3, 0.5, 0.65, 1, 2, 3, 5, 10, 30]
criteres = [(F, demi_fente(F)) for F in essais]
bas = [demi_fente(F) for F in np.geomspace(0.02, 0.1, 15)]
haut = [demi_fente(F) for F in np.geomspace(3, 60, 80)]
A8 = 2.44 * lam * zi * 8 / f * 1e3
lentille = []
for rap in (0.1, 0.25, 0.5, 0.75, 1, 2, 4, 8, 12):
    Z = 1 / (1 / Z0 + rap * A8 * 1e-3 / (f / 8 * zi))
    lentille.append(dict(rapport=rap, Z=r6(Z), demi=r6(demi_tache(8, Z))))
meilleur = {}
for h in (8, 15, 20):
    Ns = np.arange(5, 14, 0.1)
    v = [demi_tache(N, Z0 - h, 0.05) for N in Ns]
    meilleur[h] = dict(N=round(float(Ns[int(np.argmin(v))]), 1), demi=round(float(min(v)), 3), egal=r6(np.sqrt(flou(1, Z0 - h) / (A8 / 8))))
x0 = jn_zeros(1, 1)[0]
vers_Z = lambda c: 1 / (1 / Z0 + c * 1e-3 / (f / 8 * zi))  # point trop près dont le disque de flou vaut c (µm) à f/8


def champ(N, c=0.007):
    e = c / (f / N * zi)
    pres, loin = 1 / (1 / Z0 + e), 1 / (1 / Z0 - e)
    return dict(N=N, pres=r6(pres), loin=r6(loin), total=r6(loin - pres), approche=r6(2 * N * c * Z0**2 / f**2))


def meilleur_90():
    Ns = np.arange(6, 9, 0.1)
    return round(float(Ns[int(np.argmin([demi_tache(N, Z0 - 15, 0.05, 0.9, 60) for N in Ns]))]), 1)


def ecart_airy(rapport):  # la tache d’Airy seule, puis les rayons seuls, comparés à la somme des ondes
    vrai = demi_tache(8, vers_Z(rapport * A8), 0.02, bout=40 + 8 * rapport)
    return demi_tache(8, Z0) / vrai - 1, np.sqrt(0.5) * rapport * A8 / vrai - 1


def franges(F):  # intensité dans la bande éclairée, 1 pour les rayons ; |x| < 0,4 largeur de fente
    x = np.linspace(0, 0.4, 4001)
    k = np.sqrt(8 * F)
    (S1, C1), (S2, C2) = fresnel((x + 0.5) * k), fresnel((x - 0.5) * k)
    I = ((C1 - C2) ** 2 + (S1 - S2) ** 2) / 2
    return dict(F=F, centre=r6(I[0]), bas=r6(I.min()), haut=r6(I.max()))


def deux_lampes(n, tirages=20000):
    # La moyenne des images vaut 2 + 2·Re(m·e^(iφ)), avec m la moyenne des e^(i·saut) : le contraste est |m|.
    rng = np.random.default_rng(56)
    m = np.zeros(tirages, complex)
    for _ in range(n // 100):
        m += np.exp(2j * np.pi * rng.random((tirages, 100), dtype=np.float32)).sum(1) / n
    return r6(abs(m).mean())


print(json.dumps(dict(
    camera=dict(zi=r6(zi), focalePx=r6(zi / p), mmParPixel=r6(p * Z0 / zi), faux=r6(p * Z0 / f)),
    fente=[dict(a=a, nm=nm, noir=r6(nm * 1e-6 * 2000 / a), moitie=r6(np.sinc(0.5) ** 2), cote=r6(np.sinc(1.5) ** 2))
           for a in (0.05, 0.1, 0.2, 0.4) for nm in (450, 550, 650)],
    disque=dict(zero=r6(x0 / np.pi), part=r6(1 - j0(x0) ** 2 - j1(x0) ** 2)),
    taches=[dict(N=N, Z=Z, flou=r6(flou(N, Z)), demi=r6(demi_tache(N, Z))) for Z in (285, 300, 315) for N in (4, 5.6, 8, 11, 16, 22)],
    fft=[dict(N=N, Z=Z, demi=round(float(demi_tache_fft(N, Z)), 2)) for N, Z in ((8, 300), (8, 285), (11, 285), (16, 285), (4, 285))],
    onde=r6(onde),
    criteres=[dict(F=F, demi=r6(v)) for F, v in criteres],
    limites=dict(onde=r6(max(abs(onde / (4 * F) / v - 1) for F, v in zip(np.geomspace(0.02, 0.1, 15), bas))), rayon=r6(max(abs(0.5 / v - 1) for v in haut))),
    lentille=lentille,
    meilleur=meilleur,
    champ=[champ(8), champ(16)],
    meilleur90=meilleur_90(),
    troisMicrons=r6(demi_tache(8, vers_Z(3))),
    bornesTache=dict(airy=r6(max(abs(ecart_airy(v)[0]) for v in np.linspace(0.02, 0.25, 12))), rayon=r6(max(abs(ecart_airy(v)[1]) for v in np.linspace(8, 30, 45)))),
    franges=[franges(3), franges(r6(1 / (4 * lam * 50)))],
    delft=r6(onde / demi_fente(0.25) - 1),
    lampes=[dict(n=100, moyen=deux_lampes(100, 100000)), dict(n=10000, moyen=deux_lampes(10000, 2000))],
), indent=1))
