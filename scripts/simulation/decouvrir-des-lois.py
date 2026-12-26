"""Valeurs de référence de la leçon « Découvrir des lois et construire des modèles hybrides ».

Écrites dans src/lib/simulateurs/references/decouvrir-des-lois.json par :
node scripts/verifier-code.mjs --ecrire decouvrir-des-lois
Une masse de 1 kg, un ressort de 100 N/m, un amortisseur de 2 kg/s. Lois inventées, une par cas :
- dur : le ressort durcit, 1 000 N/m³ en plus ; sec : frottement presque constant, 1 N, v / racine(v² + 0,01) ; air : force v·|v|.
État des calculs : q = 10 x et v, en m/s. Bruit de position : 1, 2, 4 ou 8 mm (écart type), un point toutes les 0,02 s, pendant 2 s.

Les équations trouvées sont enregistrées, arrondies, dans decouvrir-des-lois-campagnes.json. Ici, on les relit et on les rejuge toutes ;
les vingt premiers tirages à 2 mm sont aussi refaits depuis les mesures. Réglages des campagnes :
- sindy : position seule mesurée ; lâchers à 10, 15 et 20 cm, un quatrième à 17 cm choisit ; tirage g : np.random.default_rng([100 + bruit, g]), g = 0 à 199 ;
  dix termes jusqu'au degré 3 ; seuils 0, 0,05, 0,1, 0,15, 0,2, 0,3, 0,4, 0,6, 0,8 et 1,2 m/s² sur la contribution typique de chaque terme ;
  différences sur 3 points (une variante), Savitzky-Golay de degré 4 sur 9, 13, 17 ou 21 points, forme faible (fonction test (1 − s²)³ sur 13 ou 21 points,
  bibliothèque lissée sur 9 ou 13 points) ; choix : l'équation la plus courte parmi celles dont l'écart sur 17 cm dépasse le meilleur de 10 % au plus.
  Ces 10 % viennent d'un essai préalable : 60 autres tirages, vitesse mesurée aussi, 0, 2, 5 et 10 % essayés, compte des listes exactes, donc loi connue ;
  « tolerance » : listes choisies avec 5, 20 et 40 % sur les mêmes 200 tirages (un bit par terme) ;
  « refait » : termes gardés, coefficients réglés à travers le solveur sur les positions mesurées (Gauss-Newton, 6 tours) ;
- controle : ce que l'on peut vérifier sans connaître la loi. Règles écrites avant le calcul : coefficients refaits, lâcher neuf à 40 cm pendant 2 s
  (bruit np.random.default_rng([500 + bruit, g])), marge à 95 % calculée avec le bruit connu et la sensibilité de la trajectoire aux coefficients ;
- formules : force rendue par les réseaux de la leçon « Simulation différentiable » (simulation-differentiable-reseaux.json), tous les 0,1 m/s ; arbres
  de 9 nœuds au plus, opérations + − × ÷ racine et valeur absolue, 200 arbres, 30 générations, coût ln(écart + 0,001) + 0,05 taille, graine k ;
  hasard : même nombre d'arbres différents ; formes : deux constantes réglées à travers le solveur sur les mesures (graine [2026, k]) ;
- energie : position et vitesse mesurées (2 mm et 0,02 m/s), graine [2026, 6, k], k = 0 à 19 ; réseaux de 10 et 8 neurones ; 600 tours de L-BFGS sur les
  pentes lissées, puis au plus 150 tours à travers RK4 par fenêtres de 20 ou 100 pas, frein 1e-6 ; le lâcher à 17 cm choisit parmi les trois états ;
  formule : SINDy, même bibliothèque, puis coefficients refaits à travers le solveur. Tous les réseaux ont reçu ce même entraînement, après un premier
  essai, à travers le solveur seul, où l'hamiltonien ne convergeait pas.
Comparaisons par paires, sur les mêmes tirages : [cas gagnés par le premier seul, par le second seul, p du test des signes].
"""
import functools
import json
from collections import Counter
from math import comb
from pathlib import Path

import numpy as np

ICI = Path(__file__).parent
lire = lambda nom: json.loads((ICI / nom).read_text(encoding="utf-8"))
FICHE = lire("decouvrir-des-lois-campagnes.json")
RESEAUX = lire("simulation-differentiable-reseaux.json")["duel"]
H = 0.02
NOMS = ["1", "x", "v", "x²", "x·v", "v²", "x³", "x²·v", "x·v²", "v³"]
BON = np.isin(np.arange(10), [1, 2, 6])
SEUILS = [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.6, 0.8, 1.2]
R = lambda v, n=2: round(float(v), n) + 0.0
sig = lambda v, n=2: float(f"{float(v):.{n}g}")
trois = lambda e, n=2: [sig(np.median(e), n), sig(np.min(e), n), sig(np.max(e), n)]
SIGNE = {"signe": np.sign, "abs": lambda v: v * np.abs(v)}


def biblio(q, v, plus=""):
    t = [1 + 0 * q, q, v, q * q, q * v, v * v, q**3, q * q * v, q * v * v, v**3]
    return np.stack(t + ([SIGNE[plus](v)] if plus else []), -1)


ACC = dict(
    dur=lambda q, v: -10 * q - 2 * v - q**3, libre=lambda q, v: -10 * q - q**3,
    sec=lambda q, v: -10 * q - 2 * v - v / np.sqrt(v * v + 0.01), air=lambda q, v: -10 * q - 2 * v - v * np.abs(v))


def suivre(pente, q, v, n, fin=2):
    """États (n + 1, 2, …) toutes les 0,02 s ; un calcul qui s'emballe est arrêté à 5 m."""
    u, h = np.array([q, v], float), H / fin
    suite = [u]
    with np.errstate(all="ignore"):
        for _ in range(n):
            for _ in range(fin):
                a = pente(u)
                b = pente(u + h / 2 * a)
                c = pente(u + h / 2 * b)
                u = u + h / 6 * (a + 2 * b + 2 * c + pente(u + h * c))
            u = np.where(np.abs(u) < 50, u, 50.0)
            suite.append(u)
    return np.array(suite)


masse = lambda acc: lambda u: np.array([10 * u[1], acc(u[0], u[1])])


def equation(w, plus=""):
    """Accélération donnée par une ligne de coefficients par tirage, factorisée pour aller vite."""
    c = np.moveaxis(np.asarray(w, float), -1, 0)

    def acc(q, v):
        a = c[0] + v * (c[2] + v * (c[5] + v * c[9])) + q * (c[1] + v * (c[4] + v * c[8]) + q * (c[3] + v * c[7] + q * c[6]))
        return a + c[10] * SIGNE[plus](v) if plus else a

    return masse(acc)



JUGES = np.array([[1.3, 0, -0.8, 1.7, 4.0], [0, 1.2, -1.0, 0.5, 0]])  # quatre départs neufs, puis 40 cm
BORNE = 1000
ecart_mm = lambda a, b: 100 * np.sqrt(np.mean(np.minimum(np.abs(a - b), 90) ** 2, 0))


@functools.lru_cache(None)
def verite(loi):
    return suivre(masse(ACC[loi]), *JUGES, 200, 5)[:, 0]


def juger(pente, loi, tirages, fin=2):
    """Erreurs typiques sur la position en mm, pendant 4 s : (quatre départs réunis, lâcher à 40 cm)."""
    depart = np.repeat(JUGES[:, None], tirages, 1)
    e = ecart_mm(suivre(pente, *depart, 200, fin)[:, 0], verite(loi)[:, None])
    return np.sqrt(np.mean(e[:, :4] ** 2, 1)), e[:, 4]


def bilan(dedans, loin):
    if not len(loin):
        return dict(n=0)
    return dict(dedans=trois(dedans), loin=[min(BORNE, x) for x in trois(loin)], metre=int(np.sum(loin > BORNE)), n=len(loin))


def wilson(k, n, z=1.96):
    p = k / n
    c, e = p + z * z / 2 / n, z * np.sqrt(p * (1 - p) / n + z * z / 4 / n / n)
    return [int(round(100 * (c - e) / (1 + z * z / n))), int(round(100 * (c + e) / (1 + z * z / n)))]


def signes(a, b):
    """Test des signes : a et b, nombres de cas gagnés par chacun ; p, probabilité d'un partage au moins aussi inégal par hasard."""
    a, b = int(a), int(b)
    return [a, b, sig(min(1, 2 * sum(comb(a + b, i) for i in range(min(a, b) + 1)) / 2 ** (a + b)), 1)]


plus_petit = lambda x, y: signes(np.sum(np.asarray(x) < 0.999 * np.asarray(y)), np.sum(np.asarray(y) < 0.999 * np.asarray(x)))


# --- Mesures et méthode, refaites ici
@functools.lru_cache(None)
def lachers_exacts(loi, departs, n):
    return suivre(masse(ACC[loi]), departs, 0 * np.array(departs), n, 5)[:, 0]


def lachers(loi, graine, bruit, departs, n=100):
    r = np.random.default_rng(graine)
    propre = lachers_exacts(loi, tuple(departs), n)
    sortie = []
    for i in range(len(departs)):
        q = propre[:, i] + bruit / 100 * r.standard_normal(n + 1)
        r.standard_normal(n + 1)  # vitesse, tirée mais non utilisée
        q[0] = departs[i]
        sortie.append(q)
    return sortie


def lisser(series, m):
    p = np.linalg.pinv(np.vander(np.arange(-m, m + 1) * H, 5, increasing=True))
    glisse = lambda w: np.concatenate([np.correlate(q, w, "valid") for q in series])
    return biblio(glisse(p[0]), glisse(p[1]) / 10), glisse(2 * p[2]) / 10


def sindy(T, b, seuils):
    taille = np.sqrt(np.mean(T**2, 0))
    Q, S = np.linalg.qr(T / taille)
    b = Q.T @ b
    sortie = []
    for s in seuils:
        garde = np.ones(T.shape[1], bool)
        for _ in range(12):
            c = np.zeros(T.shape[1])
            if garde.any():
                c[garde] = np.linalg.lstsq(S[:, garde], b, rcond=None)[0]
            suite = garde & (np.abs(c) >= s)
            if (suite == garde).all():
                break
            garde = suite
        sortie.append(c / taille)
    return sortie


def choisir(essais, temoin, regles=(1.1,)):
    w = np.array(essais)
    s = suivre(equation(w), np.full(len(w), 1.7), np.zeros(len(w)), 100, 1)[:, 0]
    e = np.sqrt(np.mean((s - temoin[:, None])[1:] ** 2, 0))
    k = (w != 0).sum(1)
    choix = []
    for r in regles:
        bons = np.flatnonzero(e <= r * e.min())
        bons = bons[k[bons] == k[bons].min()]
        choix.append(w[bons[np.argmin(e[bons])]])
    return choix


refaits = 0
masque = lambda w: int(sum(1 << j for j in range(10) if w[j]))
for g in range(20):
    *series, temoin = lachers("dur", [102, g], 2, [1, 1.5, 2, 1.7])
    w, *autres = choisir([c for m in (4, 6, 8, 10) for c in sindy(*lisser(series, m), SEUILS)], temoin, (1.1, 1.05, 1.2, 1.4))
    refaits += int(np.allclose(w, FICHE["sindy"]["dur/2/sg"]["w"][g], atol=1e-3) and [masque(a) for a in autres] == [FICHE["tolerance"][f"2/{t}"][g] for t in (5, 20, 40)])

# --- Simulateur : 200 autres tirages, 13 points de lissage
VRAI30 = suivre(masse(ACC["dur"]), [3.0], [0.0], 100, 5)[:, 0]
simulateur = {}
for bruit in (1, 2, 4, 8):
    seuils = [0.1, 0.2, 0.3, 0.6]
    w = np.array([sindy(*lisser(lachers("dur", [7, g], bruit, [1, 1.5, 2]), 6), seuils) for g in range(200)])
    n = (w != 0).sum(-1)
    exact = ((w != 0) == BON).all(-1).sum(0)
    e = ecart_mm(suivre(equation(w), np.full(w.shape[:2], 3.0), np.zeros(w.shape[:2]), 100)[:, 0], VRAI30[:, :, None])
    for j, s in enumerate(seuils):
        simulateur[f"{bruit}/{s}"] = dict(
            exact=int(exact[j]), plus=int((n[:, j] > 3).sum()), moins=int((n[:, j] < 3).sum()), termes=R(n[:, j].mean(), 1),
            metre=int((e[:, j] > BORNE).sum()), mediane=sig(np.median(e[:, j])))

# --- Tirage du simulateur : bruit 2026, écrit à deux décimales dans le simulateur et refait ici
propre = suivre(masse(ACC["dur"]), [1, 1.5, 2], [0, 0, 0], 100, 5)[:, 0].T
bruit2026 = np.round(np.random.default_rng(2026).normal(size=(3, 101)), 2)
bruit2026[:, 0] = 0
tirage = []
for bruit in (1, 2, 4, 8):
    for s, w in zip((0.1, 0.2, 0.3, 0.6), sindy(*lisser(propre + bruit / 100 * bruit2026, 6), (0.1, 0.2, 0.3, 0.6))):
        e = ecart_mm(suivre(equation(w), 3.0, 0.0, 100)[:, 0], VRAI30[:, 0])
        tirage.append(dict(bruit=bruit, seuil=s, gardes=[int(j) for j in np.flatnonzero(w)], loi=[R(a, 3) for a in w], erreur=min(1000, sig(e, 3))))

# --- Toutes les équations enregistrées, rejugées
campagnes, exacts = {}, {}
for cle, c in FICHE["sindy"].items():
    loi, plus = c["loi"], c["plus"]
    w = np.array(c["w"], float)
    n = w != 0
    # pas de 0,01 s pour les campagnes dont la leçon cite l'erreur en détail, 0,02 s pour les autres
    d, l = juger(equation(w[:, None], plus), loi, len(w), 2 if cle in ("dur/2/sg", "sec//sg") else 1)
    noms = NOMS + [plus]
    o = bilan(d, l)
    o["frequents"] = [["+".join(noms[j] for j in np.flatnonzero(m)), k] for m, k in Counter(map(tuple, n)).most_common(3)]
    if loi == "dur":
        ok, avec = (n == BON).all(1), (n | ~BON).all(1)
        o |= dict(exact=int(ok.sum()), part=wilson(int(ok.sum()), len(w)), en_trop=int((avec & ~ok).sum()), perd=int((~avec).sum()))
        o |= dict(juste=bilan(d[ok], l[ok]), faux=bilan(d[~ok], l[~ok]), x3=trois(1000 * w[ok, 6], 4))
        exacts[cle] = ok
    if "refait" in c:
        w2 = np.array(c["refait"], float)
        d, l = juger(equation(w2[:, None], plus), loi, len(w))
        o["refait"] = bilan(d, l)
        if loi == "dur":
            o["refait"] |= dict(juste=bilan(d[ok], l[ok]), faux=bilan(d[~ok], l[~ok]), coefficients={
                NOMS[j]: trois(-w2[ok, j] * 10 ** [0, 1, 0, 0, 0, 0, 3][j], 3) for j in (1, 2, 6)})
    if loi != "dur":  # signal d'alarme : écart au lâcher de 17 cm, en mm
        t = np.array([lachers(loi, [102, g], 2, [1, 1.5, 2, 1.7])[3] for g in range(len(w))]).T
        s = suivre(equation(w, plus), np.full(len(w), 1.7), np.zeros(len(w)), 100)[:, 0]
        o["alarme"] = trois(100 * np.sqrt(np.mean((s - t)[1:] ** 2, 0)))
    campagnes[cle] = o
sans = np.zeros((1, 10))
sans[0, 1:3] = -10, -2
campagnes["sans correction"] = {k: v[0] for k, v in bilan(*juger(equation(sans[:, None]), "dur", 1)).items() if k in ("dedans", "loin")}

deux = lambda a, b: signes(np.sum(exacts[a] & ~exacts[b]), np.sum(exacts[b] & ~exacts[a]))
exacts["lach/10-15-20"] = exacts["dur/2/sg"]
paires = {f"{b} mm, {x} et {y}": deux(f"dur/{b}/{x}", f"dur/{b}/{y}") for b in (1, 2, 4, 8) for x, y in (("sg", "df"), ("sg", "faible"))}
paires |= {f"{x} et {y}": deux(f"lach/{x}", f"lach/{y}") for x, y in (("10-15-20", "10-10-10"), ("10-15-20", "15-15-15"), ("10-15-20", "20-20-20"), ("20-20-20", "10-10-10"))}
tolerance = {}
for bruit in (1, 2, 4, 8):
    for t in (5, 10, 20, 40):
        m = [masque(w) for w in FICHE["sindy"][f"dur/{bruit}/sg"]["w"]] if t == 10 else FICHE["tolerance"][f"{bruit}/{t}"]
        tolerance[f"{bruit}/{t}"] = [sum(a == 70 for a in m), sum(a & 70 != 70 for a in m)]  # listes exactes, listes où un vrai terme manque


# --- Contrôle sans connaître la loi
def controle(cle, bruit):
    """Pour chaque équation : écart et marge à 17 puis 40 cm (mm), termes dont le coefficient ne se distingue pas de 0, écart à 40 cm avant de refaire."""
    c = FICHE["sindy"][cle]
    w, brut, s, pas = np.array(c["refait"], float), np.array(c["w"], float), bruit / 100, 1e-4
    n, p = w.shape
    tous = np.repeat(w[:, None], p + 1, 1)
    tous[:, range(p), range(p)] += pas
    depart = np.array([1, 1.5, 2, 1.7, 4])
    x = suivre(equation(tous[:, :, None]), np.tile(depart, (n, p + 1, 1)), np.zeros((n, p + 1, 5)), 100, 1)[1:, 0]
    pente, prevu = (x[:, :, :p] - x[:, :, p:]) / pas, x[:, :, p]
    avant = suivre(equation(brut), np.full(n, 4.0), np.zeros(n), 100, 1)[1:, 0]
    vrai = suivre(masse(ACC[c["loi"]]), [1.7, 4.0], [0, 0], 100, 5)[1:, 0]
    z = np.random.default_rng(1).standard_normal((4000, p)) ** 2
    ecarts, nuls = [], []
    for k in range(n):
        a = np.flatnonzero(w[k])
        A = pente[:, k][:, a, :3].transpose(0, 2, 1).reshape(-1, len(a))
        echelle = np.linalg.norm(A, axis=0)
        _, S, V = np.linalg.svd(A / echelle, full_matrices=False)
        racine = s * (V.T / S) / echelle[:, None]  # racine de la covariance des coefficients
        nuls.append(a[np.abs(w[k, a]) < 1.96 * np.sqrt((racine**2).sum(1))])
        r, ligne, chi = np.random.default_rng([500 + bruit, k]), [], np.random.default_rng(3).chisquare(100 - len(a), 4000)
        for i in (0, 1):
            m = vrai[:, i] + s * r.standard_normal(100)
            large = np.linalg.svd(pente[:, k][:, a, 3 + i] @ racine, compute_uv=False)
            ligne += [ecart_mm(prevu[:, k, 3 + i], m), 100 * np.quantile(np.sqrt(((s * s + large**2) * z[:, : len(a)]).sum(1) + s * s * chi) / 10, 0.95)]
        ecarts.append(ligne + [ecart_mm(avant[:, k], m)])
    return w != 0, np.array(ecarts), nuls


controles = {}
for cle, bruit in (("dur/2/sg", 2), ("dur/8/sg", 8), ("sec//sg", 2)):
    n, e, nuls = controle(cle, bruit)
    bonne = (n == BON).all(1) if cle != "sec//sg" else np.zeros(len(n), bool)
    trop = (n | ~BON).all(1) & ~bonne if cle != "sec//sg" else bonne
    o = {}
    for nom, m in (("bonnes", bonne), ("trop", trop), ("manque", ~bonne & ~trop)):
        if m.any():
            t = e[m]
            o[nom] = dict(n=int(m.sum()), ecart17=sig(np.median(t[:, 0])), ecart40=min(BORNE, sig(np.median(t[:, 2]))), marge40=sig(np.median(t[:, 3])),
                          alarme17=int((t[:, 0] > t[:, 1]).sum()), alarme40=int((t[:, 2] > t[:, 3]).sum()), double40=int((t[:, 2] > 2 * bruit).sum()),
                          double40_avant=int((t[:, 4] > 2 * bruit).sum()), indistinct=int(sum(len(nuls[k]) > 0 for k in np.flatnonzero(m))))
    if cle != "sec//sg":
        reste = n.copy()
        for k, a in enumerate(nuls):
            reste[k, a] = False
        o["exact_apres_retrait"] = int((reste == BON).all(1).sum())
    controles[cle] = o

# --- Bibliothèque : contributions typiques et colonnes semblables
x, v = suivre(masse(ACC["dur"]), [2.0], [0.0], 100, 10)[:, :, 0].T
taille = lambda c: np.sqrt(np.mean(c**2))
contributions = dict(x=R(10 * taille(x), 1), v=R(2 * taille(v), 1), x3=R(taille(x**3), 1))
semblables = []
for amplitudes in ([1], [1, 1.5, 2]):
    t = np.linspace(0, 0.6, 61)
    q = np.concatenate([a * np.cos(10 * t) for a in amplitudes])
    w = np.concatenate([-a * np.sin(10 * t) for a in amplitudes])
    s = np.linalg.svd(np.array([c / np.linalg.norm(c) for c in (q, q**3, q * w * w)]), compute_uv=False)
    semblables.append(R(s[-1] / s[0], 2))

# --- Formules : arbres relus et rejugés
OPS = {"+": np.add, "-": np.subtract, "*": np.multiply, "/": np.divide}


def valeur(t, v, c):
    if isinstance(t, str):
        return v if t == "v" else next(c)
    a = valeur(t[1], v, c)
    if len(t) == 2:
        return np.sqrt(np.abs(a)) if t[0] == "rac" else np.abs(a)
    return OPS[t[0]](a, valeur(t[2], v, c))


taille_arbre = lambda t: 1 if isinstance(t, str) else 1 + sum(map(taille_arbre, t[1:]))
formule = lambda t, p: lambda v: p[0] * valeur(t, v, iter(p[1:]))


def reseau(t, v):
    t = np.array(t)
    return np.tanh(np.multiply.outer(v, t[:6]) + t[6:12]) @ t[12:18] + t[18]


def reseaux(t):  # tous les réseaux à la fois, un par ligne
    a, b, c = np.moveaxis(np.array(t)[:, None, :18].reshape(len(t), 1, 3, 6), 2, 0)
    d = np.array(t)[:, 18:]
    return lambda v: (c * np.tanh(a * v[..., None] + b)).sum(-1) + d


FORMES = dict(
    racine=lambda v, a, c: a * v / np.sqrt(v * v + c * c), abs=lambda v, a, c: a * v / (np.abs(v) + abs(c)), tanh=lambda v, a, c: a * np.tanh(v / c),
    cube=lambda v, a, c: a * v + c * v**3, carre=lambda v, a, c: a * v + c * v * np.abs(v))
VUES = dict(sec=np.arange(-16, 11) / 10, air=np.arange(-15, 11) / 10)
avec_force = lambda f: masse(lambda q, v: -10 * q - 2 * v - f(v))


TEMOINS = {loi: suivre(masse(ACC[loi]), [1.7], [0.0], 100, 20)[:, :, 0] for loi in ("sec", "air")}


def temoin(loi, k):  # quatrième lâcher de la leçon X3, à 17 cm : position et vitesse
    r = np.random.default_rng([2026, k])
    r.normal(0, 0.02, (101, 2, 3))
    b = r.normal(0, 0.02, (101, 2))
    b[0] = 0
    return TEMOINS[loi] + b


formules = {}
for loi, tirages in FICHE["formules"].items():
    juges, choix, ecarts, front = [], [], [], {}
    for k, f in enumerate(tirages):
        y = reseau(RESEAUX[loi]["physique+reseau"][k], VUES[loi])
        with np.errstate(all="ignore"):
            e = [np.sqrt(np.mean((formule(t, p)(VUES[loi]) - y) ** 2)) for t, p in f["front"]]
            z = [np.sqrt(np.mean((formule(t, p)(VUES[loi]) - y) ** 2)) for t, p in f["hasard"]]
        n, m = [[taille_arbre(t) for t, _ in f[c]] for c in ("front", "hasard")]
        meilleur = lambda e, n, s: min(a for a, b in zip(e, n) if b <= s)
        ecarts.append([[meilleur(e, n, s), meilleur(z, m, s)] for s in (4, 6, 9)])
        for s in range(1, 10):
            front.setdefault(s, []).append(meilleur(e, n, s))
        i = f["choix"]
        if k < 3:  # le choix enregistré est refait pour trois réseaux
            c = temoin(loi, k)
            regle = [np.sqrt(np.mean((suivre(avec_force(formule(t, p)), [1.7], [0.0], 100, 1)[1:, :, 0] - c[1:]) ** 2)) for t, p in f["front"]]
            assert i == next(i for i, r in enumerate(regle) if r <= 1.1 * min(regle))
        t, p = f["front"][i]
        choix.append(n[i])
        juges.append([a[0] for a in juger(avec_force(formule(t, p)), loi, 1)])
    ecarts = np.array(ecarts)
    d, l = np.array(juges).T
    o = bilan(d, l) | dict(tailles=dict(sorted((str(k), v) for k, v in Counter(choix).items())), front=[R(np.median(front[s]), 2) for s in range(1, 10)])
    o["hasard"] = {str(s): dict(evolution=R(np.median(ecarts[:, i, 0]), 3), hasard=R(np.median(ecarts[:, i, 1]), 3), paire=plus_petit(ecarts[:, i, 0], ecarts[:, i, 1]))
                   for i, s in enumerate((4, 6, 9))}
    N = juger(avec_force(reseaux(RESEAUX[loi]["physique+reseau"])), loi, len(tirages))
    o["reseau"] = bilan(*N)
    o["contre_reseau"] = dict(dedans=plus_petit(d, N[0]), loin=plus_petit(l, N[1]))
    o["formes"], o["contre_recherche"], regle = {}, {}, {}
    T = np.stack([temoin(loi, k) for k in range(len(tirages))], -1)
    for nom, constantes in FICHE["formes"][loi].items():
        c = np.array(constantes)[:, :, None, None]
        J = juger(avec_force(lambda v: FORMES[nom](v, c[:, 0, 0], c[:, 1, 0])), loi, len(c))
        o["formes"][nom] = bilan(*J)
        o["contre_recherche"][nom] = dict(dedans=plus_petit(J[0], d), loin=plus_petit(J[1], l))
        u = suivre(avec_force(lambda v: FORMES[nom](v, c[:, 0, 0, 0], c[:, 1, 0, 0])), np.full(len(c), 1.7), np.zeros(len(c)), 100, 1)
        regle[nom] = np.mean((u - T)[1:] ** 2, (0, 1))
    o["formes_choisies"] = dict(sorted(Counter(list(regle)[i] for i in np.argmin(list(regle.values()), 0)).items()))
    o["sans"] = {k: v[0] for k, v in bilan(*juger(avec_force(lambda v: 0 * v), loi, 1)).items() if k in ("dedans", "loin")}
    formules[loi] = o
arbres = [0, 2]
for n in range(2, 10):
    arbres.append(2 * arbres[n - 1] + 4 * sum(arbres[k] * arbres[n - 1 - k] for k in range(1, n - 1)))


# --- Réseau qui apprend une énergie, réseau libre, formule ; t : (tirages, réglages)
def hamilton(t, frein=0):
    a, b, d, w = np.moveaxis(t[:, None, :40].reshape(len(t), 1, 4, 10), 2, 0)

    def f(u):
        s = w * (1 - np.tanh(a * u[0][..., None] + b * u[1][..., None] + d) ** 2)
        return 10 * np.array([(s * b).sum(-1), -(s * a).sum(-1)]) - np.array([0 * u[1], frein * u[1]])

    return f, lambda u: (w * np.tanh(a * u[0][..., None] + b * u[1][..., None] + d)).sum(-1)


def plein(t):
    a, b, d, x, y = np.moveaxis(t[:, None, :40].reshape(len(t), 1, 5, 8), 2, 0)

    def f(u):
        h = np.tanh(a * u[0][..., None] + b * u[1][..., None] + d)
        return 10 * np.array([(h * x).sum(-1) + t[:, 40:41], (h * y).sum(-1) + t[:, 41:42]])

    return f


vraie_energie = lambda u: u[1] ** 2 / 2 + u[0] ** 2 / 2 + u[0] ** 4 / 40
energie = {}
for loi, methodes in FICHE["energie"].items():
    energie[loi], detail = {}, {}
    exact = suivre(masse(lambda q, v: ACC[loi](q, v)), [1, 1.5, 2, 1.7], [0, 0, 0, 0], 100, 10)
    for nom, t in methodes.items():
        t = np.array(t, float)
        f, appris = (equation(t[:, None]), None) if nom == "formule" else (plein(t), None) if nom == "libre" else hamilton(t, t[:, 40:41] if t.shape[1] > 40 else 0)
        d, l = juger(f, loi, len(t))
        o = bilan(d, l)
        detail[nom] = d
        temoins = np.stack([exact[:, 0, 3] + np.r_[0, np.random.default_rng([2026, 6, k]).normal(0, 0.02, exact.shape)[1:, 0, 3]] for k in range(len(t))], -1)
        o["ecart17"] = trois(ecart_mm(suivre(f, np.full((len(t), 1), 1.7), np.zeros((len(t), 1)), 100, 1)[1:, 0, :, 0], temoins[1:]))
        if loi == "libre":
            u = suivre(f, *np.repeat(JUGES[:, None, :4], len(t), 1), 3000)
            e = vraie_energie(np.moveaxis(u, 1, 0))
            derive = 100 * np.max(np.abs(e / e[0] - 1), (0, 2))
            o["derive"] = trois(derive)
            detail["derive " + nom] = derive
            if appris:
                h = appris(np.moveaxis(u, 1, 0))
                o["appris"] = sig(np.max(np.abs(h - h[0])), 1)
        if t.shape[1] == 41:
            o["c"] = [R(np.median(t[:, 40])), R(t[:, 40].min()), R(t[:, 40].max())]
        energie[loi][nom] = o
    energie[loi]["paires"] = {"hamilton et libre": plus_petit(detail["hamilton"], detail["libre"])}
    if loi == "libre":
        energie[loi]["paires"]["derive, hamilton et libre"] = plus_petit(detail["derive hamilton"], detail["derive libre"])
    else:
        energie[loi]["paires"]["hamilton+frein et libre"] = plus_petit(detail["hamilton+frein"], detail["libre"])

if __name__ == "__main__":
    print(json.dumps(dict(
        refaits=refaits, contributions=contributions, semblables=semblables, simulateur=simulateur, tirage=tirage, campagnes=campagnes, paires=paires, tolerance=tolerance, controles=controles,
        formules=formules, arbres=arbres[1:], energie=energie), ensure_ascii=False, indent=1))
