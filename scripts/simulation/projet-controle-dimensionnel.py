"""Valeurs de référence de la leçon « Contrôle dimensionnel par vision » : simulateur, cartes et images.

Écrites dans src/lib/simulateurs/references/projet-controle-dimensionnel.json par :
node scripts/verifier-code.mjs --ecrire projet-controle-dimensionnel
« lire » est une autre mesure que celle de la leçon : elle prend les vrais pixels voisins de chaque rayon, sans spline
ni image entière. « fin » contrôle l’image par un dessin 16 fois plus fin, flouté puis moyenné. « risques » intègre les
formules 19 et 20 du JCGM 106 au lieu de tirer au hasard.
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.optimize import brentq, least_squares
from scipy.special import ndtr

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "contenu/superieur/simulation/projet-controle-dimensionnel/code"))
from bilan import bilan  # noqa: E402
from bord import marche  # noqa: E402
from cercle import cercle  # noqa: E402
from etalonner import echelle  # noqa: E402
from etude import composantes  # noqa: E402
from photo import FLOU, PIXEL, ZI, gris  # noqa: E402
from tirages import erreurs  # noqa: E402

rng = np.random.default_rng(2026)
PX = PIXEL * 300 / ZI  # mm par pixel, vraie valeur


def grille(n, R, cx=0.0, cy=0.0):
    """Vrais pixels les plus proches de 17 points par rayon, et leur place le long du rayon."""
    a = (np.arange(n) * 2 * np.pi / n)[:, None]
    r = R + np.arange(-8, 9)
    u, v = np.round(cx + r * np.cos(a) - 0.5) + 0.5, np.round(cy + r * np.sin(a) - 0.5) + 0.5
    return a[:, 0], u, v, (u - cx) * np.cos(a) + (v - cy) * np.sin(a) - R


def ajuster(g, a, s, R, cx=0.0, cy=0.0):
    r = R + marche(g, s)[2]
    return cercle(cx + r * np.cos(a), cy + r * np.sin(a), np.array([cx, cy, R]))


def lire(D=20.0, n=360, bruit=None, modele=gris, **k):
    """Diamètre en pixels. Le centre approché est donné : seul le bord est cherché."""
    X, Y = k.get("pose", (0, 0))[:2]
    R = D / 2 / PX
    a, u, v, s = grille(n, R, X / PX, Y / PX)
    e = modele(u, v, D, **k)
    if bruit is not None:
        e = e + np.sqrt(e + 25) * bruit.normal(size=e.shape)
    return 2 * ajuster(np.minimum(e, 10000) * 0.0255, a, s, R, X / PX, Y / PX)[0][2]


base = lire()
def ecart(**k):  # µm
    return 1000 * 20 * (lire(**k) / base - 1)


def r(x, n=2):
    return round(float(x), n) + 0.0


# 1. L’image, contre un dessin 16 fois plus fin.
def fin(cx, cy, m=16, n=28):
    c = (np.arange(n * m) + 0.5) / m - n / 2
    k = PIXEL / ZI * (1 + 0.002 * ((c + cx) ** 2 + (c[:, None] + cy) ** 2) / 1596**2)
    rho = np.hypot((c + cx) * k, (c[:, None] + cy) * k)
    trou, avant = rho * 300 < 10, rho * 299 < 10
    fine = gaussian_filter(7000 * (0.02 + 0.98 * (0.9 * trou + 0.1 * avant)), m)
    moyen = fine.reshape(n, m, n, m).mean(axis=(1, 3))[8:-8, 8:-8]
    p = np.arange(n) - n / 2 + 0.5
    v, u = np.meshgrid(p + cy, p + cx, indexing="ij")
    calcul = gris(u, v, 20, flanc=0.1)[8:-8, 8:-8]
    return np.abs(moyen - calcul).max() / 7000, calcul, moyen


R0 = 10 / PX
image = dict(rayon=r(R0, 1), droite=r(100 * fin(round(R0), 0)[0], 1), biais=r(100 * fin(round(R0 * 0.8), round(R0 * 0.6))[0], 1))
# Six pixels de part et d’autre du bord, en gris de 0 à 255 : la formule, puis le dessin fin.
image["formule"], image["dessin"] = ([r(0.0255 * q, 0) for q in m[6, 3:9]] for m in fin(round(R0), 0)[1:])

# 2. La tache d’Airy à f/8, en flou gaussien équivalent, d’après le bord d’une marche.
f = np.linspace(1e-6, 1, 2001)
mtf = 2 / np.pi * (np.arccos(f) - f * np.sqrt(1 - f * f))
x = np.linspace(-3, 3, 121)
bord = 0.5 + np.trapezoid(mtf * np.sin(2 * np.pi * f * x[:, None]) / (np.pi * f), f, axis=1)
airy = least_squares(lambda q: ndtr(x / q[0]) - bord, [0.4]).x[0] * 0.55 * (1 / (1 / 25 - 1 / 300)) / 3.125 / 3.45

# 3. Sensibilités, une cause à la fois (µm sur 20 mm).
deg = np.tan(np.radians(1))
sens = dict(
    pres=r(ecart(Z=299), 1), loin=r(ecart(Z=301), 1), demi=r(ecart(Z=299.5), 1),
    flanc=[r(ecart(flanc=g), 1) for g in (0.05, 0.1, 0.3, 0.5)],
    lumiere=[r(ecart(lumiere=g), 1) for g in (0.5, 0.8, 1.2, 1.4, 1.5, 2)],
    pente=r(ecart(pose=(0, 0, deg, 0)), 1),
    place1=r(ecart(pose=(1, 1, 0, 0)), 2), place20=r(ecart(pose=(20, 0, 0, 0)), 1),
)
tirs = np.array([lire(bruit=rng) for _ in range(200)])
sens["bruit"] = r(1000 * 20 / base * tirs.std(), 2)

# 4. Un seul bord : quatre méthodes, 4 000 places du bord dans le pixel.
s0 = rng.uniform(-0.5, 0.5, 4000)
s = np.arange(-8, 9)
propre = 7000 * (0.02 + 0.98 * ndtr((s0[:, None] - s) / FLOU))
methodes = {}
for nom, bruit in (("propre", 0), ("bruit", 1)):
    p = (propre + bruit * np.sqrt(propre + 25) * rng.normal(size=propre.shape)) * 0.0255
    pas = np.abs(np.diff(p))
    i = pas[:, 1:-1].argmax(axis=1) + 1
    A, B, C = (pas[np.arange(4000), i + j] for j in (-1, 0, 1))
    para = s[i] + 0.5 + (A - C) / 2 / (A - 2 * B + C)
    # Le pixel le plus proche du gris moyen, à mi-hauteur du blanc.
    entier = s[np.abs(p - p.max(1)[:, None] / 2).argmin(axis=1)]
    methodes[nom] = {k: r(np.sqrt(np.mean((q - s0) ** 2)), 3) for k, q in (("entier", entier), ("parabole", para), ("marche", marche(p, s)[2]))}
methodes["entierMax"] = r(np.abs(entier - s0).max(), 1)


# 5. Le bilan, refait à partir d’images : 400 étalonnages de dix poses, une pièce chacun.
def essais(h, pente, n, modele=gris, rayons=20):
    """n lots de onze images : dix de la bague, une de la pièce. Tous les bords sont cherchés ensemble."""
    U = lambda x: rng.uniform(-x, x, (n, 11, 1, 1))  # noqa: E731
    D = np.where(np.arange(11) < 10, rng.normal(19.996, 0.001, (n, 1)), 20.0)[:, :, None, None]
    chaud, flanc = rng.uniform(-5, 5, (n, 2)), rng.uniform(0, 0.1, (n, 2))
    qui = (np.arange(11) == 10).astype(int)  # 0 : bague, 1 : pièce
    D = D * (1 + 11.5e-6 * chaud[:, qui, None, None])
    X, Y = U(1), U(1)
    a = (np.arange(rayons) * 2 * np.pi / rayons)[:, None]
    R = 10 / PX
    r0 = R + np.arange(-8, 9)
    u = np.round(X / PX + r0 * np.cos(a) - 0.5) + 0.5
    v = np.round(Y / PX + r0 * np.sin(a) - 0.5) + 0.5
    e = modele(u, v, D, Z=300 + U(h), pose=(X, Y, np.tan(np.radians(U(pente))), np.tan(np.radians(U(pente)))), flanc=flanc[:, qui, None, None])
    e = e + np.sqrt(e + 25) * rng.normal(size=e.shape)
    s = (u - X / PX) * np.cos(a) + (v - Y / PX) * np.sin(a) - R
    e, s = (np.broadcast_to(q, u.shape).reshape(-1, 1100, 17) for q in (e * 0.0255, s))  # par blocs de 1 100 rayons
    d = R + np.array([marche(p, q)[2] for p, q in zip(e, s)]).reshape(n * 11, rayons)
    lu = np.array([2 * cercle(k * np.cos(a[:, 0]), k * np.sin(a[:, 0]), np.array([0, 0, R]))[0][2] for k in d]).reshape(n, 11)
    return 1000 * (lu[:, 10] * 19.996 / lu[:, :10].mean(axis=1) - 20)


def tele(u, v, D, Z=300, pose=(0, 0, 0, 0), flanc=0):
    """Objectif télécentrique : rayons parallèles, à 0,1° près au bord du trou."""
    X, Y, a, b = pose

    def dedans(X, Y, Z):
        # Point du plan incliné vu par le pixel, puis distance dans ce plan.
        z = Z + a * (u * PX - X) + b * (v * PX - Y)
        k = 1 + np.tan(np.radians(0.1)) / 10 * (z - 300)
        x, y = u * PX * k, v * PX * k
        z = Z + a * (x - X) + b * (y - Y)
        return (D / 2 - np.sqrt((x - X) ** 2 + (y - Y) ** 2 + (z - Z) ** 2)) / PX

    loin, pres = dedans(X, Y, Z), dedans(X + a, Y + b, Z - 1)
    trou, paroi = ndtr(np.minimum(loin, pres) / FLOU), ndtr(pres / FLOU)
    return 7000 * (0.02 + 0.98 * ((1 - flanc) * trou + flanc * paroi))


def total(h, pente):
    return np.linalg.norm(list(bilan(h, pente).values()))


bilans = {}
for nom, h, pente in (("telQuel", 0.5, 1), ("cale", 0.05, 0.1)):
    e, m = erreurs(np.random.default_rng(1), h, pente, 400_000), essais(h, pente, 200)
    bilans[nom] = dict(u=r(total(h, pente)), U=r(2 * total(h, pente), 1), rapport=r(25 / total(h, pente), 1),
                       tirages=r(e.std(), 1), dansU=r(100 * np.mean(abs(e) < 2 * total(h, pente)), 1),
                       plusDe50=r(1e4 * np.mean(abs(e) > 50), 0), images=r(m.std(ddof=1), 1), partHauteur=r(100 * (1000 * 20 / 300 * h / np.sqrt(3) / total(h, pente)) ** 2, 0))
# Histogrammes du programme de la leçon (même graine), en parts pour mille, de −60 à 60 µm par 4 µm.
histo = [np.round(np.histogram(erreurs(np.random.default_rng(2026), h, p), np.arange(-60, 61, 4))[0] / 100).astype(int).tolist() for h, p in ((0.5, 1), (0.05, 0.1))]
bilans["poses40"] = r(2 * np.linalg.norm(list(bilan(0.5, 1, 40).values())), 1)
bilans["limite"] = r(brentq(lambda h: 2 * total(h, 0.1) - 12.5, 0.01, 1), 2)
bilans["sansHauteur"] = r(np.sqrt(total(0.05, 0.1) ** 2 - bilan(0.05, 0.1)["hauteur de la pièce"] ** 2), 1)
# Flancs brillants, de 0 à 30 % : l’effet n’est plus tout à fait proportionnel, on prend sa moitié mesurée.
b = bilan(0.05, 0.1)
b["flanc de la pièce"] = b["flanc de la bague"] = ecart(flanc=0.3) / 2 / np.sqrt(3)
bilans["brillant"] = r(2 * np.linalg.norm(list(b.values())), 0)
c, tous = bilan(0.05, 0.1), total(0.05, 0.1)
commun = np.linalg.norm([v for k, v in c.items() if "bague" in k])
bilans["commun"] = dict(u=r(commun, 1), propre=r(np.sqrt(tous**2 - commun**2), 1), rho=r((commun / tous) ** 2, 2), cent=r(np.sqrt(commun**2 + (tous**2 - commun**2) / 100), 1))
t0 = lire(modele=tele)
bilans["tele"] = dict(u=r(essais(0.5, 1, 400, tele).std(ddof=1), 1), droite=r(essais(0.5, 0.1, 200, tele).std(ddof=1), 1),
                      hauteur=r(1000 * 20 * (lire(modele=tele, Z=299.5) / t0 - 1), 1), pente=r(1000 * 20 * (lire(modele=tele, pose=(0, 0, deg, 0)) / t0 - 1), 1))

# 6. L’étude 10 × 3 × 3 refaite 4 000 fois sans image : que vaut son écart type ?
def rr(main, geste, pente, n=4000):
    x = []
    for _ in range(n):
        Z = rng.uniform(-main, main, 3)[:, None] + rng.uniform(-geste, geste, (10, 3, 3))
        a2 = np.sum(np.radians(rng.uniform(-pente, pente, (2, 10, 3, 3))) ** 2, axis=0)
        x.append(np.sqrt(sum(max(c, 0) for c in composantes(20000 * (1 - a2 / 4) * 300 / (300 + Z) - 20000))))
    return [r(q, 1) for q in np.percentile(x, (2.5, 50, 97.5))]


etude = dict(telQuel=rr(0, 0.5, 1), cale=rr(0.03, 0.02, 0.1))


# 7. Risques, par intégration : production normale centrée, écart type 20 µm ; erreur normale d’écart type u.
def risques(u, U):
    y = np.linspace(-200, 200, 40001)
    p = np.exp(-y * y / 800) / 20 / np.sqrt(2 * np.pi) * (y[1] - y[0])
    bon = abs(y) <= 50
    dans = lambda q: ndtr((q - y) / u) - ndtr((-q - y) / u)  # noqa: E731
    d = {}
    for nom, g in (("sans", 0), ("avec", U)):
        oui, non = dans(50 - g), 1 - dans(50 + g)
        d[nom] = [r(1e4 * np.sum(p * q), 2) for q in (oui * ~bon, non * bon, 1 - oui - non)]
    return d


risque = dict(mauvais=r(2e4 * ndtr(-2.5), 0), cale=risques(total(0.05, 0.1), 2 * total(0.05, 0.1)),
              limite=r(100 * ndtr(-2), 1))



# 8. Ce qui est commun à une série, ce qui change la conclusion. Un tirage à part, pour ne rien décaler plus haut.
suite = np.random.default_rng(2027)
b = bilan(0.05, 0.1)
fige = np.hypot(b["certificat de la bague"], b["flanc de la bague"])
bilans["commun"]["fige"] = r(fige)
bilans["commun"]["renouvele"] = r(np.sqrt(commun**2 - fige**2))
bilans["bague"] = r(19.996 / echelle(np.random.default_rng(2026), 0.5)[0])
bilans["hauteurEtude"] = r(20000 / 300 * np.hypot(0.03, 0.02) / np.sqrt(3))
# La pente, seule : effet moyen sur la pièce, sur la moyenne de dix bagues, puis sur le résultat.
q = 1 - np.sum(np.radians(suite.uniform(-1, 1, (2, 11, 200_000))) ** 2, axis=0) / 4
bilans["pente"] = [r(20000 * (x.mean() - 1), 1) for x in (q[0], q[1:].mean(axis=0), q[0] / q[1:].mean(axis=0))]
# Lampe double : pièce seule, puis pièce et bague sous la même lampe.
bilans["lampe"] = [r(ecart(lumiere=2), 1), r(1000 * (19.996 * lire(lumiere=2) / lire(19.996, lumiere=2) - 20), 1)]


def parois(g):  # U avec des parois de 0 à g
    b["flanc de la pièce"] = b["flanc de la bague"] = ecart(flanc=g) / 2 / np.sqrt(3)
    return 2 * np.linalg.norm(list(b.values()))


bilans["limiteParois"] = r(brentq(lambda g: parois(g) - 12.5, 0.1, 0.3, xtol=1e-4), 1)
u, y = total(0.05, 0.1), np.linspace(-200, 200, 4001) + 1e-9


def tri(m, s, u, g, c=0.0):  # production de moyenne m et d’écart type s, étalonnage décalé de c : sur 10 000 trous
    p = np.exp(-(((y - m) / s) ** 2) / 2) / s / np.sqrt(2 * np.pi) * (y[1] - y[0])
    dans = lambda q: ndtr((q - y - c) / u) - ndtr((-q - y - c) / u)  # noqa: E731
    return 1e4 * np.sum(p * dans(50 - g) * (abs(y) > 50)), 1e4 * np.sum(p * (dans(50 + g) - dans(50 - g)))


risque["production"] = [dict(m=m, s=s, mauvais=r(q[0], 1), doute=r(q[1], 0)) for m, s in ((0, 20), (0, 10), (10, 20), (20, 20)) for q in [tri(m, s, u, 2 * u)]]
# Un étalonnage tenu toute une série : le décalage c est tiré une fois, l’erreur propre à chaque pièce reste.
n = 100_000
c = suite.normal(0, 1, n) + suite.uniform(-1, 1, n) * 3.15 + suite.uniform(-1, 1, n) * 1.15 + suite.normal(0, b["hauteur de la bague"], n)
grille_c = np.linspace(-9, 9, 73)
for nom, g in (("sansGarde", 0), ("avecGarde", 2 * u)):
    x = np.interp(c, grille_c, [tri(0, 20, np.sqrt(u**2 - commun**2), g, k)[0] for k in grille_c])
    risque[nom] = dict(moyenne=r(x.mean(), 1), centiles=[r(k, 1) for k in np.percentile(x, (5, 95))], plusDeUn=r(100 * np.mean(x > 1), 0))


# 9. Le simulateur : caméra parfaite, trou de 20 mm, bruit en part du blanc normal.
P0 = PIXEL * 300 / (1 / (1 / 25 - 1 / 300))
def simuler(L, Z, b, k):
    R = 10 / P0
    a, u, v, s = grille(360, R)
    e = 7000 * L * (0.02 + 0.98 * ndtr((R * 300 / Z - np.hypot(u, v)) / FLOU)) + 7000 * b * np.random.default_rng(k).normal(size=u.shape)
    q, res = ajuster(np.minimum(e, 10000) * 0.0255, a, s, R)
    return 2 * q[2] * P0, 1000 * P0 * res.std()


table = []
for L in (0.5, 1, 2):
    for Z in (299, 300, 301):
        for b in (0.01, 0.03, 0.1):
            z = np.array([simuler(L, Z, b, k) for k in range(8)])
            table.append(dict(L=L, Z=Z, b=b, lu=r(z[:, 0].mean(), 3), ecartType=r(1000 * z[:, 0].std(ddof=1), 1), points=r(z[:, 1].mean(), 1)))

print(json.dumps(dict(pxTheorie=r(P0, 5), pxVrai=r(PX, 5), image=image, airy=r(airy, 2), sens=sens, methodes=methodes, bilans=bilans, histo=histo,
                      etude=etude, risque=risque, table=table), ensure_ascii=False, indent=1))
