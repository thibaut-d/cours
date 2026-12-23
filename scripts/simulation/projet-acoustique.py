"""Valeurs de référence de la leçon « Propagation d’une onde acoustique ».

Écrites dans src/lib/simulateurs/references/projet-acoustique.json par :
node scripts/verifier-code.mjs --ecrire projet-acoustique
Autres méthodes que celles du site. Salle avec panneaux : le voisinage est une matrice creuse, et non un parcours de grille.
Salle à murs rigides : somme exacte des modes propres, sans grille ni pas de temps imposé par la stabilité. Tube : lecture
directe de l’onde renvoyée. Le reste (déplacements, durées, bout du panneau, grilles, fautes glissées) appuie les phrases de
la leçon. Une valeur qui explose n’est pas enregistrée : seul le fait l’est.
Pour aller vite : le schéma est linéaire et ses coefficients ne changent pas avec le temps. Un seul calcul par salle, avec une
impulsion à la machine, donne donc toutes les fréquences, par convolution avec la bouffée. Les salles d’une même grille
avancent ensemble, en colonnes d’un même tableau ; les paquets de salles, indépendants, avancent en parallèle.
"""
import json
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache

import numpy as np
from scipy import sparse

V, CO, LX, LY = 343, 0.7, 6, 4


def ligne(n):
    """Voisins le long d’une ligne de n nœuds ; un bord compte deux fois son voisin intérieur."""
    M = sparse.lil_matrix((n, n))
    M.setdiag(1, 1)
    M.setdiag(1, -1)
    M[0, 1] = M[-1, -2] = 2
    return M


def bouffee(f, t):
    u = f * t - 3
    return 10 * np.exp(-u * u) * np.sin(2 * np.pi * u)


def matrice(nx, ny, co):
    """Un pas du schéma, loin des parois : p → 2p + Co² · (somme des 4 voisins − 4p)."""
    voisins = sparse.kron(ligne(nx), sparse.eye(ny)) + sparse.kron(sparse.eye(nx), ligne(ny))
    return sparse.csr_matrix(2 * (1 - 2 * co**2) * sparse.eye(nx * ny) + co**2 * voisins)


def salle(panneaux, machine=(1, 1), z=3, murs=39, demi=False):
    return panneaux, machine, z if panneaux else 3, murs, demi


def neuf(m, bureau, ny):
    return [round((bureau[0] + i) * m) * ny + round((bureau[1] + j) * m) for i in (-0.5, 0, 0.5) for j in (-0.5, 0, 0.5)]


REPONSES = {}


def impulsions(m, duree, salles, bureaux=((4.5, 3),), cotes=(LX, LY)):
    """Pression aux points d’écoute après une impulsion à la machine ; une colonne par salle."""
    lx, ly = cotes
    nx, ny = lx * m + 1, ly * m + 1
    x, y = (g.ravel() for g in np.meshgrid(np.arange(nx) / m, np.arange(ny) / m, indexing="ij"))
    e = 1e-9
    a = np.zeros((nx * ny, len(salles)))
    p, q = np.zeros_like(a), np.zeros_like(a)
    for c, (panneaux, machine, z, murs, demi) in enumerate(salles):
        gauche, droite = np.full(nx * ny, 1 / murs), np.full(nx * ny, 1 / murs)
        if "A" in panneaux:
            gauche[y < 2 + e] = 1 / z
        if "B" in panneaux:
            droite[y > 2 - e] = 1 / z
        if demi:  # le nœud du bout du panneau : une demi-case de panneau, une demi-case de mur
            for paroi in (gauche, droite):
                paroi[abs(y - 2) < e] = (paroi[abs(y - 2) < e] + 1 / murs) / 2
        a[:, c] = CO * (gauche * (x < e) + droite * (x > lx - e) + ((y < e) * 1.0 + (y > ly - e)) / murs)
        p[round(machine[0] * m) * ny + round(machine[1] * m), c] = CO**2  # état juste après l’impulsion
    bord = np.flatnonzero(a[:, 0])
    a = a[bord]
    M = matrice(nx, ny, CO)
    noeuds = sorted({i for b in bureaux for i in neuf(m, b, ny)})
    trace = np.zeros((round(duree * V * m / CO), len(noeuds), len(salles)))
    for k in range(len(trace)):
        trace[k] = p[noeuds]
        r = M @ p
        r -= q
        r[bord] = (r[bord] + a * q[bord]) / (1 + a)
        p, q = r, p
    for c, s in enumerate(salles):
        REPONSES[m, s, cotes] = trace[:, :, c], noeuds, ny


@lru_cache(None)
def bilan(panneaux, f, m, bureau=(4.5, 3), duree=0.1, cotes=(LX, LY), **k):
    """Énergie moyenne du bureau pendant la durée d’écoute, et plus grande pression entendue."""
    trace, noeuds, ny = REPONSES[m, salle(panneaux, **k), cotes]
    n = round(duree * V * m / CO)
    assert n <= len(trace)
    h = trace[:n, [noeuds.index(i) for i in neuf(m, bureau, ny)]]
    s = bouffee(f, np.arange(n) * CO / (m * V))[:, None]
    p = np.fft.irfft(np.fft.rfft(h, 2 * n, axis=0) * np.fft.rfft(s, 2 * n, axis=0), axis=0)[:n]  # convolution
    return (p**2).mean(), abs(p).max()


def niveau(panneaux, f, m, **k):
    return 10 * np.log10(bilan(panneaux, f, m, **k)[0] / 4e-10)


def niveau_exact(f):
    """Murs rigides : chaque mode est un oscillateur poussé par la bouffée ; on somme les modes jusqu’à 4 f."""
    dt = 1 / (40 * f)
    t = np.arange(0, round(0.1 / dt) + 1) * dt
    s = bouffee(f, t)
    points = [(u, w) for u in (4, 4.5, 5) for w in (2.5, 3, 3.5)]
    p = np.zeros((9, len(t)))
    for m in range(int(8 * f * LX / V) + 1):
        for n in range(int(8 * f * LY / V) + 1):
            w = np.pi * V * np.hypot(m / LX, n / LY)
            if w > 2 * np.pi * 4 * f:
                continue
            forme = lambda x, y: np.cos(m * np.pi * x / LX) * np.cos(n * np.pi * y / LY)
            poids = (1 + (m > 0)) * (1 + (n > 0)) / (LX * LY)
            noyau = np.sin(w * t) / w if w else t
            q = V**2 * poids * forme(1, 1) * np.convolve(s, noyau)[: len(t)] * dt
            p += np.outer([forme(*c) for c in points], q)
    return 10 * np.log10(np.trapezoid((p**2).mean(axis=0), t) / 0.1 / 4e-10)


r = lambda v, c=6: round(float(v), c) + 0.0
CAS = ["", "A", "B", "AB"]
grille = lambda f: 20 if f == 500 else 10


def baisses(f, m, cas=CAS[1:], **k):
    vide = niveau("", f, m, **k)
    return [r(vide - niveau(c, f, m, **k)) for c in cas]


BOUGER = [((0.8, 1), (4.5, 3)), ((1.2, 1), (4.5, 3)), ((1, 0.8), (4.5, 3)), ((1, 1.2), (4.5, 3))]
BOUGER += [((1, 1), b) for b in ((4.3, 3), (4.7, 3), (4.5, 2.8), (4.5, 3.2))]
quatre = lambda **k: [salle(c, **k) for c in CAS]
prevu, demi = quatre(), [salle("AB", demi=True)]
bouge = prevu + [s for x in BOUGER[:4] for s in quatre(machine=x[0])]
autres = quatre(machine=(3, 1)) + quatre(machine=(1, 1.5)) + [salle(c, z=z) for z in (2, 4) for c in CAS[1:]] + demi
bureaux = [(4.5, 3)] + [b for _, b in BOUGER[4:]]
LOIN = dict(bureau=(23.5, 22), cotes=(42, 42), machine=(20, 20))  # murs trop loin pour un écho en 100 ms
PAQUETS = [(m, 0.2, bouge[i : i + 5], bureaux) for m in (20, 10) for i in range(0, 20, 5)]
PAQUETS += [(40, 0.1, prevu), (40, 0.1, demi), (20, 0.1, autres[:8]), (20, 0.1, autres[8:])]
PAQUETS += [(10, 0.1, autres + quatre(machine=(5, 1)) + [salle("A", z=1), salle("", murs=3)])]
PAQUETS += [(10, 0.1, [salle("", machine=(20, 20))], [(23.5, 22)], (42, 42))]
with ThreadPoolExecutor(4) as fils:
    list(fils.map(lambda paquet: impulsions(*paquet), PAQUETS))

salles = []
for x in (1, 3, 5):
    for f in (125, 250):
        salles.append(dict(x=x, f=f, m=10, niveaux=[r(niveau(c, f, 10, machine=(x, 1))) for c in CAS]))
salles.append(dict(x=1, f=500, m=20, niveaux=[r(niveau(c, 500, 20)) for c in CAS]))
total = [dict(f=f, niveau=r(niveau("A", f, 10, z=1))) for f in (125, 250)]
rigide = [dict(f=f, m=m, exact=r(niveau_exact(f), 4)) for f, m in ((125, 40), (250, 40))]
fines = [dict(f=f, m=2 * grille(f), baisses=baisses(f, 2 * grille(f))) for f in (125, 250, 500)]
deplacements = []
for machine, bureau in BOUGER:
    b, long = ([baisses(f, grille(f), machine=machine, bureau=bureau, duree=s) for f in (125, 250, 500)] for s in (0.1, 0.2))
    deplacements.append(dict(machine=machine, bureau=bureau, pires=[min(c) for c in zip(*b)], pires200=[min(c) for c in zip(*long)]))
impedances = [dict(z=z, pires=[min(c) for c in zip(*[baisses(f, grille(f), z=z) for f in (125, 250, 500)])]) for z in (2, 4)]


def grandit(co, zs, n, retard=False, seuil=1e10):
    """Un seul nœud à 1 Pa près du mur, les quatre parois en z : la pression dépasse-t-elle le seuil en n pas ? Une colonne par z."""
    nx, ny = 61, 41
    i, j = (g.ravel()[:, None] for g in np.indices((nx, ny)))
    a = co / np.array(zs) * ((i % (nx - 1) == 0) * 1.0 + (j % (ny - 1) == 0))
    p = np.repeat((i == 10) & (j == 2), len(zs), axis=1) * 1.0
    q, haut, M = p.copy(), np.zeros(len(zs)), matrice(nx, ny, co)
    for _ in range(n):
        r = M @ p
        p, q = (r - q - 2 * a * (p - q) if retard else (r - (1 - a) * q) / (1 + a)), p
        haut = np.maximum(haut, abs(p).max(axis=0))
    return [bool(h > seuil) for h in haut]


def erreur_mode(m, bord="reflect", recopie=False):
    x, y = np.arange(6 * m + 1) / m, np.arange(4 * m + 1) / m
    forme = np.outer(np.cos(2 * np.pi * x / 6), np.cos(np.pi * y / 4))

    def pas(p, q):
        P = np.pad(p, 1, mode=bord)
        return 2 * p - q + CO**2 * (P[2:, 1:-1] + P[:-2, 1:-1] + P[1:-1, 2:] + P[1:-1, :-2] - 4 * p)

    q, n = forme, 20 * m
    p = q if recopie else (pas(q, q) + q) / 2
    for _ in range(1, n):
        p, q = pas(p, q), p
    f = V / 2 * np.hypot(2 / 6, 1 / 4)
    return abs(p - forme * np.cos(2 * np.pi * f * n * CO / (m * V))).max()


oblique = lambda z, phi: 1 - ((z * np.cos(np.radians(phi)) - 1) / (z * np.cos(np.radians(phi)) + 1)) ** 2
retard = lambda N: 1 - 2 * np.arcsin(CO * np.sin(np.pi / N)) / (CO * 2 * np.pi / N)  # onde le long de x, N points par longueur d’onde
impulsions(10, 1, [salle("")])
recu = [r(bilan("", f, 10)[0] / bilan("", f, 10, duree=1)[0] / 10, 4) for f in (125, 250)]
trois = lambda **k: [min(c) for c in zip(*[baisses(f, grille(f), **k) for f in (125, 250, 500)])]
phrases = dict(
    direct=r(niveau("", 250, 10, **LOIN), 3),
    partout=r(niveau("", 250, 10) - niveau("", 250, 10, murs=3), 4),
    pics=[r(bilan("", f, grille(f))[1], 4) for f in (125, 250, 500)],
    recu=recu,  # part de l’énergie d’une seconde reçue en 100 ms
    f90=baisses(90, 10),
    balayage=[dict(f=f, baisses=baisses(f, 10 if f <= 250 else 20, ["A", "B"])) for f in range(140, 501, 20)],
    milieu500=baisses(500, 20, machine=(3, 1)),
    loin=trois(machine=(1, 1.5)),
    bouts=[r(niveau("", 125, m) - niveau("AB", 125, m, demi=True), 4) for m in (10, 20, 40)],
    bouts500=r(niveau("", 500, 20) - niveau("AB", 500, 20, demi=True), 4),
    troisieme=baisses(125, 40),
    z4=[baisses(f, grille(f), ["AB"], z=4)[0] for f in (125, 250, 500)],
    mode={nom: [r(erreur_mode(m, **k), 5) for m in (5, 10, 20, 40)] for nom, k in dict(juste={}, bord=dict(bord="edge"), recopie=dict(recopie=True)).items()},
    explose=dict(co71=grandit(0.71, [1e12], 200)[0], co70=grandit(0.7, [1e12], 5000, seuil=2)[0], retard3=grandit(0.7, [3], 60, True)[0],
                 retard39=grandit(0.7, [39], 5000, True, 2)[0], centree=grandit(0.7, [39, 3, 1, 0.1, 0.01], 5000, seuil=2)),
    alphas=[r(oblique(z, phi), 4) for z, phi in ((3, 0), (3, 45), (3, 60), (3, 80), (1 / 3, 60))],
    retards=[r(100 * retard(N), 4) for N in (10, V / 250 * 10, V / 500 * 10)],
)
print(json.dumps(dict(salles=salles, total=total, rigide=rigide, fines=fines, deplacements=deplacements, impedances=impedances, phrases=phrases,
                      cent=baisses(100, 10), long=[baisses(f, grille(f), duree=0.2) for f in (125, 250, 500)]), indent=1))
