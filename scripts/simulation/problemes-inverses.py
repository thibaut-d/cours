"""Valeurs de référence de la leçon « Problèmes inverses et régularisation ».

Écrites dans src/lib/simulateurs/references/problemes-inverses.json par :
node scripts/verifier-code.mjs --ecrire problemes-inverses
La pièce (25 °C par kW, tau = 10 h) part de 5 °C, comme dehors. Une sonde lente (1 h) relève l'échauffement toutes les
demi-heures. Inconnue : la puissance de chaque demi-heure, en kW. Le programme de chauffage est inventé ; les relevés sont
fabriqués minute par minute, pas avec la matrice A. Une graine par série indépendante.
"""
import json

import numpy as np
from scipy.optimize import brentq

R = lambda v, n=3: round(float(v), n) + 0.0
L = lambda v, n=3: [R(x, n) for x in np.ravel(v)]
rms = lambda v: float(np.sqrt(np.mean(np.square(v))))


def h(u, sonde=1.0):
    """Échauffement lu, en °C, u heures après l'allumage de 1 kW."""
    u = np.maximum(u, 0.0)
    return 25 * (1 - (10 * np.exp(-u / 10) - sonde * np.exp(-u / sonde)) / (10 - sonde))


def matrice(n, sonde=1.0):
    d = 24 / n
    t = np.arange(1, n + 1) * d
    u = t[:, None] - t
    return h(u + d, sonde) - h(u, sonde)


n, t = 48, np.arange(1, 49) / 2
A, I, D = matrice(n), np.eye(n), np.diff(np.eye(n), axis=0)
minute = np.arange(1440) / 60
milieu = minute + 1 / 120
puissance = np.where((milieu > 17 / 3) & (milieu < 55 / 6), 0.6, 0) + np.interp(milieu, [16.5, 18.5], [0, 0.8])
vrai = puissance.reshape(n, 30).mean(axis=1)
exact = lambda sonde=1.0: (h(t[:, None] - minute, sonde) - h(t[:, None] - minute - 1 / 60, sonde)) @ puissance
y0 = exact()
y = np.round(y0 + 0.1 * np.random.default_rng([2026, 49]).normal(0, 1, n), 2) + 0.0
bruit = y - y0
operateur = lambda b, M=I, A=A: np.linalg.pinv(np.vstack([A, b * M]))[:, : len(A)]
tik = lambda b, M=I, y=y: operateur(b, M) @ y
erreur = lambda x: rms(x - vrai)
ecart = lambda x, y=y: rms(y - A @ x)

# --- Chapitre 2 : invisible, instable, mal conditionné
quarts = matrice(96)[1::2]
motif = np.linalg.svd(quarts[:, :4])[2][-1]
motif = motif / motif[0]
couple = 0.6 + 0.2 * motif
U, s, Vt = np.linalg.svd(A)
alterne = 0.6 * Vt[-1] / np.max(np.abs(Vt[-1]))
rides = {str(p): float(f"{0.01 / 25 * np.sqrt((1 + (20 * np.pi / p) ** 2) * (1 + (2 * np.pi / p) ** 2)):.3g}") for p in (6, 1, 0.1)}
kappa = {str(k): float(f"{np.linalg.cond(matrice(k)):.3g}") for k in (12, 24, 48, 96, 240)}

# --- Chapitre 3
brut = np.linalg.solve(A, y)
c, c0 = U.T @ y, U.T @ y0
tronquee = lambda k, y=y: Vt[:k].T @ ((U.T @ y)[:k] / s[:k])

# --- Chapitres 4 et 5
b0, b1 = brentq(lambda b: ecart(tik(b)) - 0.1, 0.1, 3), brentq(lambda b: ecart(tik(b, D)) - 0.1, 0.5, 5)
matin, soir = slice(8, 22), slice(30, 48)


def bilan(b, M):
    P = operateur(b, M)
    x, u = P @ y, 0.1 * np.sqrt(np.sum(P**2, axis=1))
    w = np.zeros(n)
    w[matin] = 0.5
    return dict(
        beta=R(b, 2), x=L(x), marge=L(1.96 * u), erreur=R(erreur(x)), dedans=int(np.sum(np.abs(x - vrai) <= 1.96 * u)),
        matin=R(w @ x, 2), marge_matin=R(1.96 * 0.1 * np.linalg.norm(w @ P), 2), soir=R(x[soir].sum() / 2, 2), biais=L(P @ y0 - vrai))


betas = 10 ** np.linspace(-2.5, 1.5, 161)
ops = {k: np.array([operateur(b, M) for b in betas]) for k, M in (("petit", I), ("lisse", D))}


def choisir(nom, Y, sigma=0.1):
    """Pour chaque série : meilleure dose (vérité connue), désaccord, coin de la courbe en L."""
    M = dict(petit=I, lisse=D)[nom]
    X = np.einsum("bij,nj->nbi", ops[nom], Y)
    E = np.sqrt(np.mean((X - vrai) ** 2, axis=2))
    r = np.sqrt(np.mean((Y[:, None] - X @ A.T) ** 2, axis=2))
    a, g = np.log10(r), np.log10(np.linalg.norm(X @ M.T, axis=2))
    d = lambda v: np.gradient(v, np.log10(betas), axis=1)
    courbure = np.abs(d(a) * d(d(g)) - d(d(a)) * d(g)) / (d(a) ** 2 + d(g) ** 2) ** 1.5
    k = np.arange(len(Y))
    choix = dict(mieux=E.argmin(axis=1), desaccord=np.abs(r - sigma).argmin(axis=1), coin=courbure[:, 6:-6].argmax(axis=1) + 6)
    return {m: dict(beta=R(np.median(betas[i]), 2), erreur=R(np.median(E[k, i]), 2)) for m, i in choix.items()} | dict(
        trop=R(np.mean(choix["desaccord"] > choix["mieux"]), 2))


series = y0 + np.random.default_rng([2026, 49, 1]).normal(0, 0.1, (1000, n))
P0 = operateur(b0)
u0 = 0.1 * np.sqrt(np.sum(P0**2, axis=1))
couverture = np.mean(np.abs(series @ P0.T - vrai) <= 1.96 * u0, axis=0)
melange = lambda sigma: y0 + bruit * sigma / 0.1
crime = lambda sigma: A @ vrai + bruit * sigma / 0.1
lente = exact(1.5) + bruit
SIG, DOSES = (0, 0.01, 0.1, 0.2), (0, 0.1, 0.4, 0.8, 3.2)



# --- À ajouter avant le print : essais cités dans les volets « petit ou lisse ? », « une marge trompeuse », « où couper ? », « pourquoi l'énergie tient mieux »
def retrouver(A, Y, M):
    """Tikhonov, dose choisie par le principe de désaccord (0,1 °C)."""
    f = lambda b: rms(Y - A @ operateur(b, M, A) @ Y) - 0.1
    b = brentq(f, 1e-3, 50)
    return b, operateur(b, M, A) @ Y


def impulsions():
    p = sum(((milieu > a) & (milieu < a + 0.5)).astype(float) for a in (4, 12, 19))
    v, e = p.reshape(n, 30).mean(axis=1), (h(t[:, None] - minute) - h(t[:, None] - minute - 1 / 60)) @ p
    Y = e + np.random.default_rng([2026, 49, 3]).normal(0, 0.1, (50, n))
    return {k: R(np.median([rms(retrouver(A, z, M)[1] - v) for z in Y]), 2) for k, M in (("petit", I), ("lisse", D))}


def deux_heures():
    t2 = np.arange(1, 53) / 2
    A2 = h(t2[:, None] - t2 + 0.5) - h(t2[:, None] - t2)
    e = (h(t2[:, None] - minute) - h(t2[:, None] - minute - 1 / 60)) @ puissance
    Y = e + np.random.default_rng([2026, 49, 4]).normal(0, 0.1, (50, 52))
    r = {}
    for k, M in (("petit", np.eye(52)), ("lisse", np.diff(np.eye(52), axis=0))):
        X = np.array([retrouver(A2, z, M)[1] for z in Y])
        r[k] = dict(soir=R(np.median(X[:, 30:48].sum(axis=1) / 2), 1), jusqu_a_26h=R(np.median(X[:, 30:].sum(axis=1) / 2), 1))
    return r


P1 = operateur(b1, D)
couv_lisse = np.mean(np.abs(series @ P1.T - vrai) <= 1.96 * 0.1 * np.sqrt(np.sum(P1**2, axis=1)), axis=0)
w_soir = np.where(np.arange(n) >= 30, 0.5, 0)
complements = dict(
    impulsions=impulsions(), deux_heures=deux_heures(),
    marge_soir={k: R(1.96 * 0.1 * np.linalg.norm(w_soir @ P), 2) for k, P in (("petit", P0), ("lisse", P1))},
    couverture=dict(mediane=R(np.median(couverture), 2), sous_moitie=int(np.sum(couverture < 0.5)), lisse=R(couv_lisse.mean(), 2)),
    tronquee_12_27=[R(f([erreur(tronquee(k)) for k in range(12, 28)]), 2) for f in (min, max)],
    pic=R(np.arange(0, 8, 0.01)[np.argmax(h(np.arange(0, 8, 0.01)) - h(np.arange(0, 8, 0.01) - 0.5))], 1),
    taille_vrai=R(np.linalg.norm(vrai), 1),
    premiere_case={str(k): R(matrice(k)[0, 0], 3) for k in (48, 96, 240)}, force_1={str(k): R(np.linalg.norm(matrice(k), 2), 1) for k in (48, 96, 240)},
    entre_releves=R(np.max(np.abs(((h(minute[:, None] + 1 / 60 - minute) - h(minute[:, None] - minute))) @ np.repeat(alterne, 30))), 2),
)


def horaires(x):
    """Matin : heures où la réponse dépasse 0,3 kW, la moitié du palier ; soir : première demi-heure au-dessus de 0,1 kW ; paliers."""
    m = [k for k in matin_large if x[k] > 0.3]
    return [m[0] / 2, m[-1] / 2 + 0.5, next(k for k in range(30, n) if x[k] > 0.1) / 2, x[14:17].mean(), x[38:46].mean()]


matin_large = range(8, 24)
tous = {k: np.array([horaires(x) for x in series @ P.T]) for k, P in (("petit", P0), ("lisse", P1))}
complements["horaires"] = {k: dict(ici=L(horaires(P @ y), 2), min=L(np.quantile(tous[k], 0.05, axis=0), 2), max=L(np.quantile(tous[k], 0.95, axis=0), 2)) for k, P in (("petit", P0), ("lisse", P1))}


print(json.dumps(dict(
    y=L(y, 2), exact=L(y0, 4), vrai=L(vrai, 4), bruit=R(rms(bruit)), trace=L(A[:14, 0], 2),
    motif=L(motif, 2), couple=L(couple, 2), motif_invisible=bool(np.max(np.abs(quarts[:, :4] @ motif)) < 1e-9),
    alterne=L(alterne), alterne_ecart=R(np.max(np.abs(A @ alterne)), 4), rides=rides, kappa=kappa,
    s=L(s, 4), c=L(np.abs(c), 3), c0=L(np.abs(c0), 3), v={str(k): L(Vt[k - 1] * np.sign(Vt[k - 1][np.abs(Vt[k - 1]).argmax()])) for k in (1, 3, 11, 48)},
    brut=dict(x=L(brut, 2), min=R(brut.min(), 1), max=R(brut.max(), 1), erreur=R(erreur(brut), 1)),
    tronquee={str(k): dict(x=L(tronquee(k)), erreur=R(erreur(tronquee(k)), 2), ecart=R(ecart(tronquee(k)), 2)) for k in (4, 12, 30)},
    simulateur=[dict(s=g, b=b, erreur=R(erreur(x)), sans=R(erreur(tik(b, y=y0))), bruit=R(rms(x - tik(b, y=y0))), ecart=R(ecart(x, melange(g)))) for g in SIG for b in DOSES for x in [tik(b, y=melange(g))]],
    u=[dict(b=R(b, 3), erreur=R(erreur(tik(b))), sans=R(erreur(tik(b, y=y0))), bruit=R(rms(tik(b) - tik(b, y=y0)))) for b in 10 ** np.linspace(-1.5, 1, 26)],
    map=dict(beta=0.2, erreur=R(erreur(tik(0.2)), 2), dedans=int(np.sum(np.abs(tik(0.2) - vrai) <= 1.96 * 0.1 * np.sqrt(np.diag(np.linalg.inv(A.T @ A + 0.04 * I)))))),
    petit=bilan(b0, I), lisse=bilan(b1, D),
    cru={str(g): dict(beta=R(b, 2), erreur=R(erreur(tik(b)), 2)) for g in (0.05, 0.2) for b in [brentq(lambda b: ecart(tik(b)) - g, 0.01, 5)]},
    coin={k: dict(beta=R(betas[i], 2), erreur=R(erreur(tik(betas[i], M)), 2)) for k, M in (("petit", I), ("lisse", D)) for i in [None]
          for a, g in [(np.log10([ecart(tik(b, M)) for b in betas]), np.log10([np.linalg.norm(M @ tik(b, M)) for b in betas]))]
          for d in [lambda v: np.gradient(v, np.log10(betas))]
          for i in [int((np.abs(d(a) * d(d(g)) - d(d(a)) * d(g)) / (d(a) ** 2 + d(g) ** 2) ** 1.5)[6:-6].argmax()) + 6]},
    mille={k: choisir(k, series) for k in ("petit", "lisse")},
    couverture=dict(moyenne=R(couverture.mean(), 2), creneau18=R(couverture[17], 2), dernier=R(couverture[47], 2)),
    crime=dict(parfait=bool(erreur(np.linalg.solve(A, A @ vrai)) < 1e-9), fin=R(erreur(np.linalg.solve(A, y0)), 2), fin_max=R(np.max(np.abs(np.linalg.solve(A, y0) - vrai)), 2),
               precis=[R(erreur(tik(0.05, y=f(0.01))), 3) for f in (crime, melange)], bruite=[R(erreur(tik(b0, y=f(0.1))), 3) for f in (crime, melange)],
               sonde=[R(erreur(tik(b1, D, lente)), 2), R(ecart(tik(b1, D, lente), lente), 2)]),
    complements=complements,
), ensure_ascii=False))
