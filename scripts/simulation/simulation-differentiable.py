"""Valeurs de référence de la leçon « Simulation différentiable et Neural ODE ».

Écrites dans src/lib/simulateurs/references/simulation-differentiable.json par :
node scripts/verifier-code.mjs --ecrire simulation-differentiable
Une masse de 1 kg sur un ressort de 100 N/m, avec un amortisseur de 2 kg/s. La force manquante est inventée : un frottement
presque constant, 1 N, adouci près de l'arrêt : v / racine(v² + 0,01). Second essai : une force v·|v|, comme dans l'air.
Position lue à 2 mm près et vitesse à 0,02 m/s près (écarts types), toutes les 0,02 s, pendant 2 s, pour trois lâchers.

Un entraînement amplifie le dernier bit : les réglages appris sont enregistrés, arrondis, dans
simulation-differentiable-reseaux.json. Ici, on les relit et on les rejuge tous ; aucun bilan n'est recopié.

Réglages des entraînements (L-BFGS-B de SciPy, maxcor 20, pas de 0,02 s, amortisseur connu de 2 kg/s ; k = numéro du tirage) :
- bruit : np.random.default_rng([2026, k]) ; la graine k fixe aussi le départ des réglages du réseau ;
- duel : lâchers à 0,10, 0,15 et 0,20 m, 2 s, k = 0 à 19 (0 à 11 pour la seconde force) ; un quatrième lâcher, à 0,17 m, bruité, choisit
  parmi six variantes au plus : fenêtres de 5, 20 ou 100 pas avec frein 0 ou 1e-6 (réseaux, 400 tours) ; degrés 3, 5, 7 et 20 ou 100 pas
  (polynôme, 300 tours) ; 9, 17 ou 33 cases entre la plus petite et la plus grande vitesse mesurées, 20 ou 100 pas, frein 1e-6 (table, 200 tours) ;
  5, 20 ou 100 pas (formules, 300 tours) ; « derivee » : moindres carrés sur l'accélération, différences sur 1 ou 2 pas de chaque côté (sans physique : degrés 1, 3 et 5) ;
  jugement : quatre départs jamais vus pendant 4 s, puis un lâcher à 0,40 m. La table et la seconde force ont été ajoutées après un premier duel ;
- fenetres : mêmes trois lâchers, k = 0 à 9, 400 tours, frein 1e-6, sans choix ; « reprises » : même bruit, départ des réglages k + 100 ;
- duree : un lâcher à 0,20 m, k = 0 à 19 (k = 0 : graine 2026 seule, celle du simulateur), fenêtres de 15, 15, 25 et 20 pas pour 0,3, 0,6, 1 et 2 s,
  600 tours et frein 1e-6 (réseaux), 300 tours sans frein (raideur et amortisseur) ;
- identifiable : k = 0, départ des réglages 0, fenêtres de 20 pas, 600 tours, frein 1e-6, amortisseur supposé de 0, 2 ou 4 kg/s.
État des calculs : q = 10 x et v, en m/s, pour que les deux aient la même taille.
"""
import functools
import json
from pathlib import Path

import numpy as np

R = lambda v, n=2: round(float(v), n) + 0.0
L = lambda v, n=2: [R(a, n) for a in np.ravel(v)]
FICHE = json.loads(Path(__file__).with_name("simulation-differentiable-reseaux.json").read_text(encoding="utf-8"))
H, K, C = 0.02, 100.0, 2.0
FORCES = dict(sec=lambda v: v / np.sqrt(v * v + 0.01), air=lambda v: v * np.abs(v))


def rk4(f, u, n, h=H):
    """Suite des états ; u : (2, départs)."""
    suite = [u]
    for _ in range(n):
        a = f(u)
        b = f(u + h / 2 * a)
        c = f(u + h / 2 * b)
        d = f(u + h * c)
        u = u + h / 6 * (a + 2 * b + 2 * c + d)
        suite.append(u)
    return np.array(suite)


def vraie(force, x0, v0, duree):
    u = np.array([10 * np.array(x0, float), np.array(v0, float)])
    return rk4(lambda u: np.array([10 * u[1], -10 * u[0] - C * u[1] - force(u[1])]), u, round(duree / H) * 5, H / 5)[::5]


# --- Modèles appris, tous les tirages à la fois. t : (tirages, réglages) ; u : (2, tirages, départs)
def reseau(t, v):
    m = t.shape[1] // 3
    t = t[:, None, :]
    return (np.tanh(v[..., None] * t[..., :m] + t[..., m : 2 * m]) * t[..., 2 * m : 3 * m]).sum(-1) + t[..., -1]


def plein(t, u):
    m = t.shape[1] // 5
    t = t[:, None, :]
    h = np.tanh(u[0][..., None] * t[..., :m] + u[1][..., None] * t[..., m : 2 * m] + t[..., 2 * m : 3 * m])
    return 10 * np.array([(h * t[..., 3 * m : 4 * m]).sum(-1) + t[..., -2], (h * t[..., 4 * m : 5 * m]).sum(-1) + t[..., -1]])


def table(t, v):
    """Deux premières colonnes : vitesses extrêmes des cases ; dehors, la dernière valeur est gardée."""
    bas, haut, f = t[:, :1], t[:, 1:2], t[:, 2:]
    n = f.shape[1]
    x = (np.nan_to_num(np.clip(v, bas, haut)) - bas) / (haut - bas) * (n - 1)
    i = np.clip(x.astype(int), 0, n - 2)
    return np.take_along_axis(f, i, 1) * (1 - x + i) + np.take_along_axis(f, i + 1, 1) * (x - i)


def poly(t, v):
    s = 0 * v
    for j in range(t.shape[1] - 1, -1, -1):
        s = s * v + t[:, j : j + 1]
    return s


def polyplein(t, u):
    t = t.reshape(len(t), 1, -1, 2)
    d = {3: 1, 10: 3, 21: 5}[t.shape[2]]
    p = np.stack([u[0] ** i * u[1] ** j for i in range(d + 1) for j in range(d + 1 - i)], -1)
    return np.array([(p * t[..., 0]).sum(-1), (p * t[..., 1]).sum(-1)])


ajoutee = lambda force: lambda t, u: np.array([10 * u[1], -10 * u[0] - C * u[1] - force(t, u)])
sec = ajoutee(lambda t, u: t[:, :1] * u[1] / np.sqrt(u[1] ** 2 + np.exp(2 * t[:, 1:2])))
MODELES = {
    "reseau seul": plein, "physique+reseau": ajoutee(lambda t, u: reseau(t, u[1])),
    "poly derivee": ajoutee(lambda t, u: poly(t, u[1])), "poly solveur": ajoutee(lambda t, u: poly(t, u[1])),
    "table derivee": ajoutee(lambda t, u: table(t, u[1])), "table solveur": ajoutee(lambda t, u: table(t, u[1])),
    "k,c": ajoutee(lambda t, u: t[:, :1] * u[0] + t[:, 1:2] * u[1]), "bonne formule": sec, "mauvaise formule": sec,
    "loi de l'air": ajoutee(lambda t, u: t[:, :1] * u[1] * np.abs(u[1])), "poly seul derivee": polyplein, "rien": ajoutee(lambda t, u: 0 * u[1]),
}
DEDANS = ([0.13, 0, -0.08, 0.17, 0.40], [0, 1.2, -1.0, 0.5, 0])  # le dernier départ est loin des données


def trajectoires(modele, fiches, u, n):
    """(pas, 2, tirages, départs) ; les tirages de même taille avancent ensemble."""
    sortie = np.empty((n + 1, 2, len(fiches), u.shape[1]))
    for taille in {len(t) for t in fiches}:
        ici = [i for i, t in enumerate(fiches) if len(t) == taille]
        t = np.array([fiches[i] for i in ici], float)
        with np.errstate(all="ignore"):
            sortie[:, :, ici] = np.clip(np.nan_to_num(rk4(lambda w: modele(t, w), np.repeat(u[:, None], len(ici), 1), n), nan=1e9), -1e9, 1e9)
    return sortie


def erreurs(nom, fiches, juste):
    """Erreur typique sur la position, en mm : (tirages, départs), plafond 1 m."""
    s = trajectoires(MODELES[nom], fiches, juste[0], len(juste) - 1)
    return np.minimum(np.sqrt(np.mean((s[:, 0] - juste[:, None, 0]) ** 2, 0)) * 100, 1000)


reunis = lambda e: np.sqrt(np.mean(e[:, :4] ** 2, 1))
etendue = lambda e, n=2: [R(np.median(e), n), R(e.min(), n), R(e.max(), n)]
duel, D, LOIN = {}, {}, {}
for cas, methodes in FICHE["duel"].items():
    juste = vraie(FORCES[cas], *DEDANS, 4)
    duel[cas] = {}
    for nom, fiches in methodes.items():
        e = erreurs(nom, fiches, juste)
        d, l = D[cas, nom], LOIN[cas, nom] = reunis(e), e[:, 4]
        duel[cas][nom] = dict(dedans=etendue(d), loin=etendue(l, 1), metre=int(np.sum(l >= 1000)), n=len(d))
gagne = lambda a, b: int(np.sum(a < b))
manches = dict(
    seul_pire_que_rien=gagne(LOIN["sec", "rien"], LOIN["sec", "reseau seul"]),
    reseau_table=[gagne(X["sec", "physique+reseau"], X["sec", "table solveur"]) for X in (D, LOIN)],
    table_seul=gagne(D["sec", "table solveur"], D["sec", "reseau seul"]),
    reseau_poly_air=gagne(D["air", "physique+reseau"], D["air", "poly solveur"]),
    reseau_table_air=[gagne(X["air", "physique+reseau"], X["air", "table solveur"]) for X in (D, LOIN)],
)
LACHERS = ([0.1, 0.15, 0.2], [0, 0, 0])
vitesses = {cas: L([f(vraie(FORCES[cas], *LACHERS, 2)[:, 1]) for f in (np.min, np.max)], 2) for cas in FORCES}


def appris(nom):
    """Écart typique entre la trajectoire apprise et les mesures qui ont servi à l'apprentissage, en mm : médiane des 20 tirages."""
    juste = vraie(FORCES["sec"], *LACHERS, 2)
    s, ecarts = trajectoires(MODELES[nom], FICHE["duel"]["sec"][nom], juste[0], 100), []
    for k in range(s.shape[2]):
        mesures = juste + 0
        mesures[1:] += np.random.default_rng([2026, k]).normal(0, 0.02, juste.shape)[1:]
        ecarts.append(100 * np.sqrt(np.mean((s[:, :, k] - mesures)[1:, 0] ** 2)))
    return R(np.median(ecarts), 1)


entrainement = {nom: appris(nom) for nom in ("reseau seul", "physique+reseau")}

# --- Énergie : E = (q² + v²) / 2 en joules, car k = 100 et m = 1
q, v = (a.ravel() for a in np.meshgrid(np.linspace(-2, 2, 41), np.linspace(-2, 2, 41)))
disque = np.hypot(q, v) <= 2
energie = {}
for nom in ("reseau seul", "physique+reseau"):
    fiches = np.array(FICHE["duel"]["sec"][nom])
    e = np.sum(trajectoires(MODELES[nom], fiches, vraie(FORCES["sec"], *DEDANS, H)[0][:, :4], 200) ** 2, 1) / 2
    hausse = 1000 * np.max(e - np.minimum.accumulate(e, 0), (0, 2))
    p = MODELES[nom](fiches, np.repeat(np.array([q, v])[:, None], len(fiches), 1))
    zone = 100 * np.mean((q * p[0] + v * p[1])[:, disque] > 1e-6, 1)
    energie[nom] = dict(monte=int(np.sum(hausse > 1)), hausse=R(hausse.max(), 0) if hausse.max() > 1 else "moins de 1", fautifs=int(np.sum(zone > 0)), zone=R(zone.max(), 0))

VIT = np.array([-1.5, -1, -0.5, -0.1, 0, 0.1, 0.5, 1, 1.5, 3])
F = reseau(np.array(FICHE["duel"]["sec"]["physique+reseau"]), VIT[None])
terme = dict(v=VIT.tolist(), vrai=L(FORCES["sec"](VIT), 1), mediane=L(np.median(F, 0), 1), bas=L(F.min(0), 1), haut=L(F.max(0), 1))

# --- Durée des fenêtres : dix entraînements par durée, jugés sur les quatre départs neufs
deux = lambda x: float(f"{x:.2g}")
QUATRE = vraie(FORCES["sec"], *DEDANS, 4)[:, :, :4]
FEN = {nom: {d: reunis(erreurs(nom, t, QUATRE)) for d, t in l.items()} for nom, l in FICHE["fenetres"].items()}
fenetres = {nom: {d: [deux(f(e)) for f in (np.median, np.min, np.max)] for d, e in l.items()} for nom, l in FEN.items()}
fenetres["deux_bat_04"] = {nom: gagne(l["2"], l["0.4"]) for nom, l in FEN.items()}
fenetres["reprises"] = {d: deux(reunis(erreurs("reseau seul", [t], QUATRE))[0]) for d, t in FICHE["reprises"].items()}

# --- Amortisseur supposé de 0, 2 ou 4 kg/s : force apprise, somme, écart entre les trois trajectoires
identifiable, suites = [], []
for c, t in FICHE["identifiable"]:
    t = np.array([t])
    n = reseau(t, np.array([[-1, -0.5, 0.5, 1.0]]))[0]
    identifiable.append(dict(c=c, terme=L(n, 1), somme=L(n + c * np.array([-1, -0.5, 0.5, 1]), 1)))
    suites.append(trajectoires(lambda t, u, c=c: np.array([10 * u[1], -10 * u[0] - c * u[1] - reseau(t, u[1])]), t, QUATRE[0], 200)[:, 0] * 100)
ecart_trois = R(np.max(np.max(suites, 0) - np.min(suites, 0)), 1)


# --- Chapitre 1 : la pente de x(1 s) selon F, en mm par newton, avec Euler
def euler(F, h, n):
    e = [(0.2, 0.0)]
    for _ in range(n):
        x, w = e[-1]
        e.append((x + h * w, w + h * (-K * x - C * w - F * w / (w * w + 0.01) ** 0.5)))
    return e


def retour(e, F, h, decalage):
    mx, mv, g = 1.0, 0.0, 0.0
    for k in range(len(e) - 2, -1, -1):
        w = e[k + decalage][1]
        r = (w * w + 0.01) ** 0.5
        g -= h * mv * w / r
        mx, mv = mx - K * h * mv, mv + h * mx - h * (C + 0.01 * F / r**3) * mv
    return 1000 * g


pentes = []
for n in (100, 200, 400, 1000):
    e = euler(1, 1 / n, n)
    diff = 500 * (euler(1 + 1e-5, 1 / n, n)[-1][0] - euler(1 - 1e-5, 1 / n, n)[-1][0]) / 1e-5
    pentes.append(dict(h=1 / n, differences=R(diff), programme=R(retour(e, 1, 1 / n, 0)), equation=R(retour(e, 1, 1 / n, 1)), fin=R(1000 * e[-1][0], 1)))
pose = lambda F: rk4(lambda u: np.array([u[1], -K * u[0] - C * u[1] - F * u[1] / np.sqrt(u[1] ** 2 + 0.01)]), np.array([0.2, 0.0]), 1000, 0.001)[-1, 0]
vraie_pente = R(500 * (pose(1 + 1e-4) - pose(1 - 1e-4)) / 1e-4)


# --- Durée des fenêtres : un ressort sans frottement, raideur inconnue ; creux de l'erreur selon k
def creux(duree):
    t = np.arange(1, round(duree / H) + 1) * H
    k = np.arange(20, 301)
    e = np.array([np.sqrt(np.mean((np.cos(np.sqrt(a) * t) - np.cos(10 * t)) ** 2)) for a in k])
    return [int(k[i]) for i in range(1, len(k) - 1) if e[i] < e[i - 1] and e[i] < e[i + 1]]


# --- Mémoire : pas à recalculer pour remonter n pas avec s états gardés (départ compris), au mieux
@functools.lru_cache(None)
def pas(n, s):
    if n == 1:
        return 0
    if s == 1:
        return n * (n - 1) // 2
    return min(m + pas(n - m, s - 1) + pas(m, s) for m in range(1, n))


memoire = dict(
    par_pas=4 * (2 + 6), tout=100 * 4 * (2 + 6), etats=101 * 2,
    reprises={str(s): pas(100, s) for s in (1, 2, 3, 5, 10, 20, 100)})


# --- Refaire l'aller à l'envers, puis frottement raide
def aller_retour(eps, h, n=None):
    f = lambda u: np.array([u[1], -K * u[0] - C * u[1] - u[1] / np.sqrt(u[1] ** 2 + eps**2)])
    n = round(2 / h)
    fin = rk4(f, np.array([0.2, 0.0]), n, h)[-1]
    return 1000 * rk4(f, fin, n, -h)[-1, 0]


envers = dict(doux=R(aller_retour(0.1, 0.02), 1), sec=R(aller_retour(0.01, 0.02), 0), sec_fin=R(aller_retour(0.01, 0.002), 0))
raide = {str(e): dict(produit=R(H * (C + 1 / e), 2), pas_max=R(2.785 / (C + 1 / e), 3)) for e in (0.1, 0.01, 0.005)}
brusque = lambda u: np.array([u[1], -K * u[0] - C * u[1] - u[1] / np.sqrt(u[1] ** 2 + 0.005**2)])
raide["0.005"]["vitesse"] = [R(1000 * abs(rk4(brusque, np.array([0.2, 0.0]), round(4 / h), h)[-1, 1]), 1) for h in (0.0002, H)]  # vraie, puis calculée, à 4 s, en mm/s


# --- Chaos : pente de la hauteur moyenne z du modèle de Lorenz selon ρ, dérivée exacte du calcul
def lorenz(duree, departs):
    def f(s):
        x, y, z, a, b, c = s
        return np.array([10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z, 10 * (b - a), a * (28 - z) - x * c - b + x, x * b + y * a - 8 / 3 * c])

    s = np.concatenate([departs, 0 * departs])
    somme, sorties = 0, {}
    for i in range(1, duree * 100 + 1):
        a = f(s)
        b = f(s + 0.005 * a)
        c = f(s + 0.005 * b)
        d = f(s + 0.01 * c)
        s = s + 0.01 / 6 * (a + 2 * b + 2 * c + d)
        somme = somme + s[5]
        if i % 500 == 0:
            sorties[i // 100] = np.abs(somme / i)
    return sorties


def moyenne_z(rho, departs):
    f = lambda u: np.array([10 * (u[1] - u[0]), u[0] * (rho - u[2]) - u[1], u[0] * u[1] - 8 / 3 * u[2]])
    u, somme = departs, 0
    for i in range(6000):
        a = f(u)
        b = f(u + 0.005 * a)
        c = f(u + 0.005 * b)
        d = f(u + 0.01 * c)
        u = u + 0.01 / 6 * (a + 2 * b + 2 * c + d)
        somme += (i >= 1000) * u[2].mean() / 5000
    return somme


departs = np.random.default_rng(2026).normal(0, 1, (3, 200)) + np.array([[5], [5], [20]])
ch = lorenz(40, departs)
chaos = dict(puissances={str(t): int(np.floor(np.log10(np.median(ch[t])) + 0.5)) for t in (5, 10, 20, 30, 40)}, vraie=R((moyenne_z(30, departs) - moyenne_z(26, departs)) / 4, 1))


# --- Un seul lâcher à 0,2 m, mesuré plus ou moins longtemps ; le premier tirage est celui du simulateur
NOMS = ["reseau seul", "physique+reseau", "k,c"]
UN = vraie(FORCES["sec"], [0.2], [0], 4)
cents, simulateur, TOUT = {}, {}, {}
for cle, t in FICHE["duree"].items():
    duree, niveau = cle.split("/")
    s = trajectoires(MODELES[NOMS[int(niveau)]], t, UN[0], 200)[:, 0, :, 0]
    e, n, mm = s - UN[:, 0], round(float(duree) / H), lambda a: 100 * np.sqrt(np.mean(np.square(a), 0))
    TOUT[cle] = mm(e)
    cents[cle] = dict(mediane=deux(np.median(mm(e))), bas=deux(mm(e).min()), haut=deux(mm(e).max()), plus_de_100=int(np.sum(mm(e) > 100)), plus_de_1000=int(np.sum(mm(e) > 1000)), n=len(t))
    simulateur[cle] = dict(pendant=R(min(mm(e[: n + 1])[0], 1000), 1), apres=R(min(mm(e[n + 1 :])[0], 1000), 1))
    if cle == "0.3/0":
        bout = 100 * np.abs(s[170:]).max(0)  # de 3,4 à 4 s
        fins = dict(plus_de_1000=int(np.sum(bout > 1000)), moins_de_150=int(np.sum(bout < 150)), moins_de_50=int(np.sum(bout < 50)), simulateur=int(bout[0] > 1000))
manches["regle_reseau_0.3"] = gagne(TOUT["0.3/2"], TOUT["0.3/1"])
manches["reseau_regle_0.6"] = gagne(TOUT["0.6/1"], TOUT["0.6/2"])
mesures = UN[:101, :, 0] + 0
mesures[1:] += np.random.default_rng(2026).normal(0, 0.02, (101, 2, 1))[1:, :, 0]
nuage = [[R(10 * a, 1), R(b)] for a, b in mesures]


if __name__ == "__main__":
    print(json.dumps(dict(
        duel=duel, manches=manches, vitesses=vitesses, entrainement=entrainement, energie=energie, terme=terme, pentes=pentes, vraie_pente=vraie_pente, creux={str(d): creux(d) for d in (0.2, 1, 2, 4)},
        memoire=memoire, envers=envers, raide=raide, chaos=chaos, fenetres=fenetres, identifiable=identifiable, ecart_trois=ecart_trois, cents=cents, fins=fins,
        simulateur=simulateur, nuage=nuage), ensure_ascii=False, indent=1))
