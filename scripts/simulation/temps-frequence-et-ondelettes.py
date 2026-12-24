"""Leçon « Temps-fréquence et ondelettes » : valeurs de référence, avec NumPy et SciPy, en JSON."""
import json
import sys
from functools import lru_cache

import numpy as np
from scipy import signal
from scipy.special import ndtr

FS, T0 = 8000, 0.437
r = lambda v, d=2: round(float(v), d) + 0.0
rms = lambda e: float(np.sqrt(np.mean(np.square(e))))
cis = lambda f, t: np.exp(-2j * np.pi * f * t)
hann = lambda m: signal.windows.hann(m, sym=False)
t = np.arange(FS) / FS
sortie = {}


# --- Une fenêtre qui glisse : note de 440 Hz, puis `f2` à partir de T0, sans bruit
def note(t0, f1=440, f2=494, force=1, phase=0, glisse=0):
    """La phase est l’intégrale exacte de la fréquence : l’instant t0 peut tomber entre deux points."""
    apres = np.maximum(t - t0, 0)
    if glisse:
        u = np.clip(t - t0 + glisse / 2, 0, glisse)
        apres = u**2 / (2 * glisse) + np.maximum(t - t0 - glisse / 2, 0)
    return np.where(t < t0, 1, force) * np.sin(2 * np.pi * (f1 * t + (f2 - f1) * apres) + np.where(t < t0, 0, phase))


def tranche(x, m, centre, zeros=4096):
    """Amplitude lue dans une fenêtre de Hann de m points, centrée au point `centre`."""
    w = hann(m)
    return 2 * abs(np.fft.rfft(x[centre - m // 2 : centre + m // 2] * w, zeros)) / w.sum()


def bande(X, df):
    """Bande où l’amplitude dépasse la moitié du sommet, par interpolation."""
    k, h = X.argmax(), X.max() / 2
    a, b = k, k
    while a > 0 and X[a] > h:
        a -= 1
    while b < X.size - 1 and X[b] > h:
        b += 1
    return [(a + (h - X[a]) / (X[a + 1] - X[a])) * df, (b - (h - X[b]) / (X[b - 1] - X[b])) * df]


sortie["simulateur"] = []
for f2 in (494, 880):
    for ms in (8, 16, 32, 64, 128):
        b = bande(tranche(note(T0, f2=f2), 8 * ms, int(0.336 * FS)), FS / 4096)
        sortie["simulateur"].append({"f2": f2, "ms": ms, "bas": r(b[0], 1), "haut": r(b[1], 1)})
# Le spectre entier est le même si le son est lu à l’envers.
x = note(T0)
sortie["envers"] = bool(np.allclose(abs(np.fft.rfft(x)), abs(np.fft.rfft(x[::-1])), atol=1e-6))

# Hann et cloche de Gauss : produit des écarts types, puis des largeurs à mi-hauteur
sortie["produits"] = {}
for nom, w in (("hann", hann(4096)), ("gauss", np.exp(-(((np.arange(65536) - 32768) / 2000) ** 2) / 2))):
    P, f, u = abs(np.fft.fft(w, 2**18)) ** 2, np.fft.fftfreq(2**18), np.arange(w.size)
    et = np.sqrt(np.average((u - np.average(u, weights=w**2)) ** 2, weights=w**2))
    ef = np.sqrt(np.average(f**2, weights=P))
    sortie["produits"][nom] = r(et * ef, 4)
    if nom == "hann":
        sortie["hann_temps"], sortie["hann_freq"] = r(et / w.size, 3), r(ef * w.size, 3)
sortie["borne"] = r(1 / (4 * np.pi), 4)

# Deux notes ensemble, fenêtre de 16 ou 64 ms, avec des zéros : sommets trouvés, pour seize décalages de phase.
# `faux` : plus grand écart (Hz) entre un sommet et la vraie note, quand il y en a deux.
sortie["ensemble"] = []
for ms, m, zeros in ((16, 128, 8192), (64, 512, 8192)):
    vus, faux = [], []
    for phase in np.arange(16) * np.pi / 8 + 0.1:
        X = tranche(np.cos(2 * np.pi * 440 * t) + np.cos(2 * np.pi * 494 * t + phase), m, 4000, zeros)
        i = np.arange(1, X.size - 1)
        pics = i[(X[i] > X[i - 1]) & (X[i] >= X[i + 1]) & (X[i] > 0.3 * X.max())] * FS / zeros
        vus.append(pics.size)
        if pics.size == 2:
            faux.append(max(abs(pics - [440, 494])))
    sortie["ensemble"].append({"ms": ms, "une": vus.count(1), "deux": vus.count(2), "faux": [r(min(faux), 0), r(max(faux), 0)]})


# --- Dater le changement : croisement des deux forces, ou modèle à deux notes
def frequence(x, a, b):
    m = slice(int(a * FS), int(b * FS))
    X = np.abs(np.fft.rfft(x[m] * hann(m.stop - m.start), 2**15))
    k = X.argmax()
    a, b, c = np.log(X[k - 1 : k + 2])
    return (k + 0.5 * (a - c) / (a - 2 * b + c)) * FS / 2**15


def reste(x, f, sens):
    """Somme des carrés que laisse une sinusoïde de fréquence f, ajustée sur les premiers (ou derniers) points."""
    c, s, y = np.cos(2 * np.pi * f * t)[::sens], np.sin(2 * np.pi * f * t)[::sens], x[::sens]
    cc, ss, cs, yc, ys, yy = (np.cumsum(v) for v in (c * c, s * s, c * s, y * c, y * s, y * y))
    d = cc * ss - cs**2
    d[:20] = np.inf
    return yy - (ss * yc**2 - 2 * cs * yc * ys + cc * ys**2) / d


def modele(x, f1, f2):
    J = reste(x, f1, 1)[:-1] + reste(x, f2, -1)[::-1][1:]
    return t[J[50:-50].argmin() + 51]


def croisement(x, f1, f2, m=512):
    e1, e2 = (abs(signal.fftconvolve(x * cis(f, t), hann(m + 1)[1:], "same")) for f in (f1, f2))
    return t[np.flatnonzero((e2 - e1)[2400:5600] > 0)[0] + 2400]


def continu(x, f1, f2, t0):
    """Même idée, mais l’onde continue sans saut et garde sa force : une seule sinusoïde, dont la fréquence change.
    Force, phase, fréquences et instant sont ajustés ensemble sur tout le son, par quatre tours de Gauss-Newton."""
    for _ in range(4):
        p, q = np.minimum(t, t0), np.maximum(t - t0, 0)
        c, s = np.cos(2 * np.pi * (f1 * p + f2 * q)), np.sin(2 * np.pi * (f1 * p + f2 * q))
        M = np.c_[c, s]
        a, b = np.linalg.solve(M.T @ M, M.T @ x)
        pente = 2 * np.pi * (b * c - a * s)
        M = np.c_[c, s, pente * p, pente * q, pente * (f1 - f2) * (t > t0)]
        d = np.linalg.solve(M.T @ M, M.T @ (x - a * c - b * s))
        f1, f2, t0 = f1 + d[2], f2 + d[3], t0 + d[4]
    return t0


def local(x, f1, f2, t0, d=0.02):
    """Écart autour de t0 (± d), divisé par l’écart ailleurs."""
    i, e = int(round(t0 * FS)), np.zeros(FS)
    for f, m in ((f1, slice(0, i)), (f2, slice(i, FS))):
        M = np.c_[np.cos(2 * np.pi * f * t[m]), np.sin(2 * np.pi * f * t[m])]
        e[m] = x[m] - M @ np.linalg.lstsq(M, x[m], rcond=None)[0]
    pres = abs(t - t0) < d
    return e[pres].std() / e[~pres].std()


def erreurs(nb, t0=None, croise=True, **reglage):
    """Pour nb sons fabriqués : erreurs (ms) du modèle et du croisement, puis écart local."""
    A = []
    for g in range(nb):
        tire = np.random.default_rng(g)
        lieu, phase, bruit = tire.uniform(0.35, 0.6), tire.uniform(0, 2 * np.pi), tire.normal(0, 0.2, FS)
        vrai = t0 or lieu
        x = note(vrai, **{**reglage, **({"phase": phase} if reglage.get("phase") else {})}) + bruit
        f1, f2 = frequence(x, 0, 0.3), frequence(x, 0.7, 1)
        m = modele(x, f1, f2)
        A.append((1000 * abs(m - vrai), 1000 * abs(croisement(x, f1, f2) - vrai) if croise else 0, local(x, f1, f2, m)))
    return np.array(A).T


def bilan(A):
    """« sous » : part des erreurs du modèle sous 1,5 ms ; « alerte » : part des écarts locaux au-dessus de 1,2."""
    q = lambda v: r(np.quantile(v, 0.95), 1)
    return {"modele95": q(A[0]), "modele_pire": r(A[0].max(), 1), "sous": r(np.mean(A[0] < 1.5 + 1e-6), 3), "croisement95": q(A[1]), "local": r(np.median(A[2]), 1), "alerte": r(np.mean(A[2] > 1.2), 3)}


def erreurs_continu(nb):
    A = []
    for g in range(nb):
        tire = np.random.default_rng(g)
        t0 = tire.uniform(0.35, 0.6)
        x = note(t0) + tire.normal(0, 0.2, FS)
        f1, f2 = frequence(x, 0, 0.3), frequence(x, 0.7, 1)
        A.append(1000 * abs(continu(x, f1, f2, croisement(x, f1, f2)) - t0))
    return np.quantile(A, 0.95)


CAS = {"net": {}, "saut de phase": {"phase": 1}, "deux fois moins fort": {"force": 0.5}, **{f"glisse {k}": {"glisse": k / 1000, "croise": False} for k in (10, 20, 30, 60)}}
sortie["dater"] = {}
for nom, k in CAS.items():
    b = bilan(erreurs(200 if nom == "net" else 60, **k))
    garder = ("local", "alerte") if "glisse" in nom else ("sous", "croisement95", "local", "alerte") if nom == "net" else ("sous", "croisement95")
    sortie["dater"][nom] = {c: b[c] for c in garder}
sortie["dater"]["continu_sous"] = bool(erreurs_continu(100) < 0.1)
# Séries longues, à part (le JSON ne change pas) :
#   python scripts/simulation/temps-frequence-et-ondelettes.py --complet
# 2 000 sons par cas, quelques minutes. Résultat : erreur du modèle à 95 % puis pire (ms), part sous 1,5 ms, croisement :
#   net 1,4 / 2,4 / 0,972 / 0,7 ; net à 437 ms 1,5 / 2,4 / 0,980 / 0,7 ; phase 0,7 / 2,7 / 0,986 / 3,3 ; demi-force 0,6 / 2,1 / 0,999 / 6,0.
#   Part du modèle net sous 1,4 ms : 0,953. Onde continue : 0,08 ms.
#   Écart local (min, médiane, max ; part > 1,2) : net 0,85 1,0 1,12 ; 0 — 10 ms 0,90 1,1 1,19 ; 0 — 20 ms 1,18 1,4 1,57 ; 0,999
#   — 30 ms 1,72 1,9 2,18 ; 1 — 60 ms 3,94 4,2 4,38 ; 1.
if "--complet" in sys.argv:
    for nom, k in {**CAS, "net à 437 ms": {"t0": T0}}.items():
        A = erreurs(2000, **k)
        print(nom, bilan(A), "sous 1,4 :", r(np.mean(A[0] < 1.4 + 1e-6), 3), "local de", r(A[2].min()), "à", r(A[2].max()), file=sys.stderr, flush=True)
    print("onde continue, erreur à 95 % :", r(erreurs_continu(2000)), "ms", file=sys.stderr)
x = note(T0) + np.random.default_rng(2026).normal(0, 0.2, FS)
f1, f2 = frequence(x, 0, 0.3), frequence(x, 0.7, 1)
sortie["exemple"] = {"f1": r(f1, 1), "f2": r(f2, 1), "modele_ms": r(1000 * modele(x, f1, f2), 0), "croisement_ms": r(1000 * croisement(x, f1, f2), 0)}

# --- Ondelettes : échelle et fréquence du sommet, pour une échelle de 1 s
f = np.arange(1, 40000) / 10000
sortie["sommet"] = {"haar": r(f[(np.sin(np.pi * f / 2) ** 2 / f).argmax()], 2), "morlet": r(6 / (2 * np.pi), 2)}


# Deux sons tenus et deux chocs à 10 ms l’un de l’autre : creux entre les deux, rapporté au plus petit sommet
def somme(x, f, ms=None, c=0.3):
    """Nombre complexe lu à l’instant c et à la fréquence f : fenêtre de Hann de `ms`, ou ondelette de Morlet."""
    if ms is None:
        s = 6 / (2 * np.pi * f)
        w = np.exp(-(((t - c) / s) ** 2) / 2)
    else:
        w = np.where(abs(t - c) < ms / 2000, 0.5 + 0.5 * np.cos(2 * np.pi * (t - c) / (ms / 1000)), 0)
    return 2 * np.sum(x * w * cis(f, t)) / w.sum()


lue = lambda x, c, f, ms=None: abs(somme(x, f, ms, c))


coup = lambda c: 3 * np.cos(2 * np.pi * 1500 * (t - c)) * np.exp(-(((t - c) / 0.0005) ** 2) / 2)
melange = np.cos(2 * np.pi * 50 * t) + np.cos(2 * np.pi * 100 * t + 1) + coup(0.5) + coup(0.51)
accord = np.cos(2 * np.pi * 440 * t) + np.cos(2 * np.pi * 494 * t + 1)
creux = lambda v: r(min(v) / min(v[0], v[-1]), 1)
sortie["choisir"] = [
    {
        "ms": ms or 0,
        "chocs": creux([lue(melange, c, 1500, ms) for c in np.linspace(0.5, 0.51, 41)]),
        "graves": creux([lue(melange, 0.3, v, ms) for v in np.linspace(50, 100, 26)]),
        "accord": creux([lue(accord, 0.3, v, ms) for v in np.linspace(440, 494, 28)]),
    }
    for ms in (4, 8, 16, 32, 64, 128, None)
]

# Deux sons tenus ensemble : part des décalages de phase (sur 24) où ils sont vus séparés, creux sous 70 %
def part(f1, f2, ms):
    F, D = np.linspace(f1, f2, 28), np.arange(24) * np.pi / 12 + 0.05
    s = lambda f, p: np.array([somme(np.cos(2 * np.pi * f * t + p), v, ms) for v in F])
    V = abs(s(f1, 0)[:, None] + s(f2, 0)[:, None] * np.cos(D) + s(f2, np.pi / 2)[:, None] * np.sin(D))
    return r(np.mean(V.min(0) < 0.7 * np.minimum(V[0], V[-1])), 3)


sortie["phases"] = [{"ms": ms or 0, "graves": part(50, 100, ms), "accord": part(440, 494, ms)} for ms in (8, 32, 64, 128, None)]

# --- Bases orthonormées : Haar et Daubechies à 4 coefficients, bords repliés
q = np.sqrt(3)
HAAR = np.array([1, 1]) / np.sqrt(2)
D4 = np.array([1 + q, 3 + q, 3 - q, 1 - q]) / (4 * np.sqrt(2))


@lru_cache
def places(n, m):
    """Pour chaque paire, les m points lus dans un signal de n points, bords repliés."""
    return (2 * np.arange(n // 2)[:, None] + np.arange(m)) % n


def etage(a, h):
    i = places(a.size, h.size)
    return a[i] @ h, a[i] @ (h[::-1] * (-1.0) ** np.arange(h.size))


def decomposer(x, h, J):
    D = []
    for _ in range(J):
        x, d = etage(x, h)
        D.append(d)
    return x, D


def recomposer(a, D, h):
    g = h[::-1] * (-1.0) ** np.arange(h.size)
    for d in D[::-1]:
        x = np.zeros(2 * a.size)
        np.add.at(x, places(x.size, h.size), a[:, None] * h + d[:, None] * g)
        a = x
    return a


a, D = decomposer(np.array([5.0, 3, 6, 10]), HAAR, 2)
sortie["quatre"] = [r(v) for v in np.r_[a, D[1], D[0]]]
sortie["d4"] = [r(v, 4) for v in D4]
rampe = np.arange(16.0)
sortie["rampe"] = {"haar": [r(v) for v in etage(rampe, HAAR)[1]], "d4": [r(v) for v in etage(rampe, D4)[1]]}
sortie["base"] = {}
for nom, h in (("haar", HAAR), ("d4", D4)):
    W = np.array([np.concatenate([a, *D]) for a, D in (decomposer(e, h, 4) for e in np.eye(64))])
    z = np.random.default_rng(2026).normal(size=64)
    a, D = decomposer(z, h, 4)
    sortie["base"][nom] = bool(np.allclose(W @ W.T, np.eye(64)) and np.allclose(recomposer(a, D, h), z))

# --- Débruiter : 1 024 points, bruit d’écart type 0,5
N, SIGMA, J = 1024, 0.5, 6
u = np.arange(N)
SONS = {
    "lisse": 2 * np.sin(2 * np.pi * u / N) + np.cos(6 * np.pi * u / N),
    "choc": np.where(u >= 0, 6 * np.exp(-u / 8), 0),
    "paliers": np.where(u < 236, 0.0, np.where(u < 625, 2.0, -1.0)),
    "tenu": 2 * np.sin(2 * np.pi * 60 * u / N),
}
SONS["choc sur onde"] = SONS["lisse"] + SONS["choc"]
doux = lambda d, s: np.sign(d) * np.maximum(abs(d) - s, 0)
dur = lambda d, s: np.where(abs(d) > s, d, 0)
univ = np.sqrt(2 * np.log(N))
estimer = lambda d: np.median(abs(d)) / 0.6745
sortie["seuil"] = {"theta": r(SIGMA * univ), "un_faux": r(1 - (1 - 2 * ndtr(-univ)) ** N)}
fk = np.fft.rfftfreq(N) * N
PASSE_BAS = np.array([1 / (1 + (fk / c) ** 8) for c in np.geomspace(1, 512, 40)])
trace = 2 * PASSE_BAS.sum(1) - PASSE_BAS[:, 0] - PASSE_BAS[:, -1]


def nettoyer(y, h, regle, seuil=None, J=J):
    a, D = decomposer(y, h, J)
    s = estimer(D[0]) * univ if seuil is None else seuil
    return recomposer(a, [regle(d, s) for d in D], h)


sortie["duel"] = []
for nom, vrai in SONS.items():
    E, haut, gagne = {}, {}, []
    for g in range(200):
        tire = np.random.default_rng(g)
        lieu = int(tire.integers(N))
        x = np.roll(vrai, lieu)
        y = x + tire.normal(0, SIGMA, N)
        essai = np.fft.irfft(np.fft.rfft(y) * PASSE_BAS, N)
        e = np.sqrt(np.mean((essai - x) ** 2, axis=1))
        s1 = estimer(etage(y, HAAR)[1])
        z = {"passe_bas": essai[e.argmin()], "passe_bas_sans_verite": essai[np.argmin(np.mean((essai - y) ** 2, axis=1) + 2 * s1**2 * trace / N)]}
        z["points"] = dur(y, s1 * univ)
        for b, h in (("haar", HAAR), ("d4", D4)):
            z[f"{b}_dur"], z[f"{b}_doux"] = nettoyer(y, h, dur), nettoyer(y, h, doux)
            # Base orthonormée : l’écart se lit aussi bien sur les coefficients.
            (ay, Dy), (ax, Dx) = decomposer(y, h, J), decomposer(x, h, J)
            dy, dx = np.concatenate(Dy), np.concatenate(Dx)
            for regle, suite in ((dur, "mieux"), (doux, "doux_mieux")):
                E.setdefault(f"{b}_{suite}", []).append(np.sqrt((sum((ay - ax) ** 2) + min(np.sum((regle(dy, v) - dx) ** 2) for v in np.arange(0, 3.1, 0.25))) / N))
            if nom == "choc":  # plus grande fausse bosse, loin du claquement
                for q in ("dur", "doux"):
                    loin = np.roll(z[f"{b}_{q}"] - x, 64 - lieu)[192:]
                    E.setdefault(f"loin_{b}_{q}", []).append(abs(loin).max())
        if nom == "lisse":
            z["d4_J5"] = nettoyer(y, D4, dur, J=5)
        for k, v in z.items():
            E.setdefault(k, []).append(rms(v - x))
            haut.setdefault(k, []).append(np.roll(v, -lieu)[:3].max())
        E.setdefault("sigma_haar", []).append(s1)
        gagne.append(int(E["haar_dur"][-1] < E["passe_bas"][-1]))
    ligne = {"son": nom, **{k: r(np.mean(v)) for k, v in E.items()}, "gagne": sum(gagne)}
    if nom == "choc":
        ligne["sommets"] = {k: r(np.mean(haut[k]), 1) for k in ("passe_bas", "haar_dur", "haar_doux")}
    sortie["duel"].append(ligne)

# Combien de nombres pour 99 % de l’énergie ?
nombre99 = lambda c: int(np.searchsorted(np.cumsum(np.sort(c**2)[::-1]) / np.sum(c**2), 0.99) + 1)


def fourier(x):
    """Base orthonormée de sinusoïdes : cosinus et sinus."""
    X = np.fft.rfft(x, norm="ortho")
    return np.r_[X[0].real, np.sqrt(2) * X[1:-1].real, np.sqrt(2) * X[1:-1].imag, X[-1].real]


tout = lambda x, h: np.concatenate([(q := decomposer(x, h, J))[0], *q[1]])
place = {"choc": np.roll(SONS["choc"], 437), "tenu": SONS["tenu"]}
place["choc sur onde"] = np.roll(SONS["choc"], 437) + SONS["lisse"]
sortie["energie99"] = {k: {"points": nombre99(x), "haar": nombre99(tout(x, HAAR)), "d4": nombre99(tout(x, D4)), "fourier": nombre99(fourier(x))} for k, x in place.items()}

# Selon la place du claquement (elles se répètent tous les 64 points)
places99 = [nombre99(tout(np.roll(SONS["choc"], k), HAAR)) for k in range(64)]
sortie["haar99"] = [min(places99), max(places99)]

# Le tirage du programme et des images : choc au point 437, graine 2026
y = place["choc"] + np.random.default_rng(2026).normal(0, SIGMA, N)
a, D = decomposer(y, HAAR, J)
s = estimer(D[0])
sortie["tirage"] = {
    "sigma": r(s), "theta": r(s * univ), "gardes": int(sum((abs(d) > s * univ).sum() for d in D)),
    "ecart_avant": r(rms(y - place["choc"])), "ecart_dur": r(rms(nettoyer(y, HAAR, dur) - place["choc"])), "ecart_doux": r(rms(nettoyer(y, HAAR, doux) - place["choc"])),
    "mesure": [r(v, 1) for v in y[380:540]], "dur": [r(v, 1) for v in nettoyer(y, HAAR, dur)[380:540]], "doux": [r(v, 1) for v in nettoyer(y, HAAR, doux)[380:540]],
    "coefs": [r(v, 1) for v in np.concatenate([a, *D[::-1]])[:256]],
}
print(json.dumps(sortie, ensure_ascii=False, indent=1))
