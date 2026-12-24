"""Leçon « Filtrer un signal et une image » : valeurs de référence, avec SciPy, en JSON."""
import json
from fractions import Fraction

import numpy as np
from scipy import signal
from scipy.ndimage import gaussian_filter

FS = 1000
r = lambda v, d=4: round(float(v), d) + 0.0
rms = lambda e: np.sqrt(np.mean(np.square(e)))
t = np.arange(4000) / FS
lente = 10 + 3 * np.sin(2 * np.pi * t) + np.sin(2 * np.pi * 8 * t)
cloche = lambda t, c: 6 * np.exp(-(((t - c) / 0.005) ** 2) / 2)
onde = lambda a, f, c: a * np.sin(2 * np.pi * f * t + c)
bruit = np.random.default_rng(2026).normal(0, 0.05, t.size)
gain = lambda b, a, f: abs(signal.freqz(b, a, np.atleast_1d(np.asarray(f, float)), fs=FS)[1])
sortie = {}

# Simulateur : passe-bas de Butterworth, choc de 6 N à 0,3 s.
T = np.arange(801) / FS
sortie["simulateur"] = []
for fc in (10, 20, 40):
    for ordre in (1, 2, 4, 8):
        y = signal.sosfilt(signal.butter(ordre, fc, output="sos", fs=FS), cloche(T, 0.3))
        g = signal.sosfreqz(signal.butter(ordre, fc, output="sos", fs=FS), [50], fs=FS)[1]
        sortie["simulateur"].append({"fc": fc, "ordre": ordre, "sommet": r(y.max()), "retard": int(y.argmax()) - 300, "creux": r(y.min()), "reste": r(0.5 * abs(g[0]))})

# Moyenne de 20 points, et ce qu’elle garde.
m = np.ones(20) / 20
sortie["moyenne"] = [{"f": f, "gain": r(gain(m, 1, f)[0])} for f in (1, 8, 10, 25, 49.8, 50, 100, 150)]
choc = cloche(t, 2.03)
sortie["moyenne_choc"] = r(signal.lfilter(m, 1, choc).max(), 2)

# Gabarit : 0 à 10 Hz à 1 % près ; 40 dB au moins de 45 à 500 Hz.
passe, coupe = np.linspace(0, 10, 201), np.linspace(45, 500, 4551)


def gabarit(b, a=1):
    return 100 * abs(gain(b, a, passe) - 1).max(), -20 * np.log10(gain(b, a, coupe).max())


sortie["fir"] = []
for fen in ("boxcar", "hann", "hamming", "blackman"):
    o, d = gabarit(signal.firwin(101, 27.5, window=fen, fs=FS))
    petit = next((N for N in range(21, 301, 2) if (g := gabarit(signal.firwin(N, 27.5, window=fen, fs=FS)))[0] <= 1 and g[1] >= 40), 0)
    sortie["fir"].append({"fenetre": fen, "ondulation": r(o, 2), "dB": r(d, 1), "plus_court": petit})
h = signal.firwin(101, 27.5, fs=FS)
sortie["fir_coefs"] = [r(h[k], 6) for k in (0, 25, 40, 50, 60)]
# Transition de 99 % à 1 %, multipliée par N / fₛ, pour une fenêtre de Hamming.
f = np.linspace(0, 500, 50001)
sortie["regle"] = []
for N in (51, 101, 201, 401):
    G = gain(signal.firwin(N, 100, fs=FS), 1, f)
    sortie["regle"].append(r((f[np.flatnonzero(G > 0.01)[-1]] - f[np.flatnonzero(abs(G - 1) > 0.01)[0]]) * N / FS, 2))
# La même mesure avec la fenêtre de Blackman
sortie["regle_blackman"] = []
for N in (51, 101, 201, 401):
    G = gain(signal.firwin(N, 100, window="blackman", fs=FS), 1, f)
    sortie["regle_blackman"].append(r((f[np.flatnonzero(G > 0.01)[-1]] - f[np.flatnonzero(abs(G - 1) > 0.01)[0]]) * N / FS, 2))

# Bande coupée dès 30 Hz : plus court filtre accepté.
large = np.linspace(30, 500, 4701)
essai30 = lambda h: abs(gain(h, 1, passe) - 1).max() <= 0.01 and gain(h, 1, large).max() <= 0.01
sortie["court30"] = next(N for N in range(101, 301, 2) if essai30(signal.firwin(N, 20, fs=FS)))
sortie["ok161"] = bool(essai30(signal.firwin(161, 20, fs=FS)))

# Butterworth d’ordre 5 à 17 Hz.
b, a = signal.butter(5, 17, fs=FS)
sos = signal.butter(5, 17, fs=FS, output="sos")
o, d = gabarit(b, a)
sortie["butter"] = {"ondulation": r(o, 2), "dB": r(d, 1), "g10": r(gain(b, a, 10)[0]), "g45": r(gain(b, a, 45)[0]), "module": r(abs(np.roots(a)).max()), "ordre_min": int(signal.buttord(10, 45, -20 * np.log10(0.99), 40, fs=FS)[0])}
sortie["retards"] = [{"f": f, "ms": r(signal.group_delay((b, a), [f], fs=FS)[1][0], 1)} for f in (1, 8, 15.7, 30)]
u = signal.sosfilt(sos, np.r_[1, np.zeros(999)])
sortie["memoire"] = int(np.flatnonzero(abs(u) > 0.01 * abs(u).max())[-1])
y = signal.lfilter(*signal.butter(12, 5, fs=FS), np.ones(2000))
sortie["ba_explose"] = bool(abs(y).max() > 1e6)
sortie["sos_fin"] = r(signal.sosfilt(signal.butter(12, 5, output="sos", fs=FS), np.ones(2000))[-1], 3)


def dedans(a, rayon):
    """Vrai si tous les pôles ont un module inférieur à `rayon` : test de Schur-Cohn, en fractions exactes."""
    c = [Fraction(float(v)) / rayon**k for k, v in enumerate(a)]
    c = [v / c[0] for v in c]
    while len(c) > 1:
        q = c[-1]
        if abs(q) >= 1:
            return False
        c = [(c[i] - q * c[-1 - i]) / (1 - q * q) for i in range(len(c) - 1)]
    return True


# Ordre 12 : plus grand module d’un pôle après arrondi (au millième, par excès), puis 300 autres arrondis.
b12, a12 = signal.butter(12, 5, fs=FS)
sortie["pole_arrondi"] = next(i / 1000 for i in range(990, 1200) if dedans(a12, Fraction(i, 1000)))
hasard = np.random.default_rng(2026)
bouge = lambda c: c * (1 + np.finfo(float).eps * hasard.integers(-1, 2, c.size))
sortie["arrondis"] = sum(bool(abs(signal.lfilter(bouge(b12), np.r_[1, bouge(a12)[1:]], np.ones(2000))).max() > 1e6) for _ in range(300))

# Coupe-bande.
sortie["coupe_bande"] = []
for q in (5, 30):
    bn, an = signal.iirnotch(50, q, fs=FS)
    y = signal.lfilter(bn, an, choc)
    sortie["coupe_bande"].append({"Q": q, "module": r(abs(np.roots(an)).max()), "g498": r(gain(bn, an, 49.8)[0]), "sommet": r(y.max(), 2), "creux": r(y.min(), 2), "apres100": r(abs(y[2130:]).max(), 3), "apres200": r(abs(y[2230:]).max(), 3), "tau_ms": r(-1 / np.log(abs(np.roots(an)).max()), 0)})

# Comparaison de la carte de réponse, à deux fréquences du réseau.
moyen = lambda x: signal.lfilter(m, 1, x)
rejet = np.vstack([signal.tf2sos(*signal.iirnotch(f, q, fs=FS)) for f, q in ((50, 30), (150, 90))])
filtres = {"rien": (lambda x: x, 0), "moyenne": (moyen, 9.5), "fir": (lambda x: signal.lfilter(h, 1, x), 50), "butter": (lambda x: signal.sosfilt(sos, x), 31.1), "rejet": (lambda x: signal.sosfilt(rejet, x), 0)}
sortie["comparer"] = []
for nom, (F, retard) in filtres.items():
    lu = lambda x: np.interp(t + retard / 1000, t, F(x))
    e = [r(rms((lu(lente + onde(0.5, f, 1) + onde(0.15, 3 * f, 2) + bruit) - lente)[1000:3000]), 3) for f in (50, 49.8)]
    c = lu(choc)
    sortie["comparer"].append({"nom": nom, "ecart": e[0], "ecart498": e[1], "sommet": r(c.max(), 2), "creux": r(c.min(), 2), "apres": r(abs(c[2130:]).max(), 2)})

# Butterworth : retard d’une onde seule, meilleur décalage (trouvé en connaissant la vérité), et E avec le choc.
mesure = lente + onde(0.5, 50, 1) + onde(0.15, 150, 2) + bruit
E = lambda y, d, vrai: rms((np.interp(t + d / 1000, t, y) - vrai)[1000:3000])
seule = lambda f: -np.unwrap(np.angle(signal.sosfreqz(sos, np.linspace(0, f, 200), fs=FS)[1]))[-1] / (2 * np.pi * f) * 1000
y = signal.sosfilt(sos, mesure)
essais = np.arange(280, 361) / 10
sortie["decalage"] = {"seule1": r(seule(1), 1), "seule8": r(seule(8), 1), "meilleur": r(essais[np.argmin([E(y, d, lente) for d in essais])], 1), "e303": r(E(y, 30.3, lente), 3)}
sortie["avec_choc"] = {"fir": r(E(signal.lfilter(h, 1, mesure + choc), 50, lente + choc), 3), "rejet": r(E(signal.sosfilt(rejet, mesure + choc), 0, lente + choc), 3)}

# Dans les deux sens.
deux = signal.sosfiltfilt(sos, choc)
# Bords : 1 000 tirages du bruit et des phases du secteur.
hasard = np.random.default_rng(2026)
phase = hasard.uniform(0, 2 * np.pi, (1000, 2, 1))
z = lente + onde(0.5, 50, phase[:, 0]) + onde(0.15, 150, phase[:, 1]) + hasard.normal(0, 0.05, (1000, t.size))
z = abs(signal.sosfiltfilt(sos, z, axis=1) - lente)
bornes = lambda q: [r(q.max(1).min(), 3), r(q.max(1).max(), 3)]
hors = np.flatnonzero(abs(deux) > 0.06)
sortie["deux_sens"] = {"sommet": r(deux.max(), 2), "decalage": int(deux.argmax()) - 2030, "avant": 2030 - int(hors[0]), "creux": r(deux.min(), 2), "debut": bornes(z[:, :100]), "fin": bornes(z[:, -100:]), "milieu": bornes(z[:, 1000:3000])}

# Départ : une force constante de 10 N, filtre au repos.
y = signal.sosfilt(sos, 10 * np.ones(1000))
zi = signal.sosfilt(sos, 10 * np.ones(1000), zi=10 * signal.sosfilt_zi(sos))[0]
sortie["depart"] = {"y20": r(y[20], 1), "max": r(y.max(), 1), "a": int(y.argmax()), "calme": int(np.flatnonzero(abs(y - 10) > 0.1)[-1]) + 1, "zi_ok": bool(abs(zi - 10).max() < 1e-9)}

# Bruit filtré : corrélation, et moyenne de 100 points.
c = np.correlate(h, h, "full")[100:] / np.sum(h**2)
bb = np.random.default_rng(2026).normal(0, 0.05, (4000, 300))
ff = signal.lfilter(h, 1, bb, axis=1)[:, 150:250]
sortie["bruit"] = {"ecart": r(0.05 * np.sqrt(np.sum(h**2)), 4), "corr1": r(c[1], 3), "corr10": r(c[10], 2), "moy_filtre": r(ff.mean(1).std(), 4), "moy_brut": r(bb[:, 150:250].mean(1).std(), 4)}
# Coupe-bande étroit réglé sur un jour, essayé un autre jour : ce qui reste de 0,5 N, une fois installé.
sortie["jours"] = [{"reseau": f, "reste": r(0.5 * gain(*signal.iirnotch(49.8, 30, fs=FS), f)[0], 3)} for f in (49.8, 50.1)]

# Image : disque de rayon 60, trame oblique.
n = 256
y, x = np.mgrid[:n, :n]
dist = np.hypot(x - 128, y - 128)
piece = 50 + 100 * np.clip(60.5 - dist, 0, 1)
image = piece + 20 * np.cos(2 * np.pi * (40.3 * x + 24.4 * y) / n)
fx = np.fft.fftfreq(n, 1 / n)
U, V = np.meshgrid(fx, fx)
A = abs(np.fft.fft2(image)) / n**2
A[np.hypot(U, V) < 20] = 0
k = np.unravel_index(A.argmax(), A.shape)
sortie["pic"] = [abs(int(U[k])), abs(int(V[k]))]
sortie["trame"] = [{"rayon": 0, "ecart": r(rms(image - piece), 1)}]
trous = lambda d: (np.hypot(U - 40.3, V - 24.4) <= d) | (np.hypot(U + 40.3, V + 24.4) <= d)
milieu = (slice(32, 224),) * 2
for d in (1, 3, 5, 6, 7, 8, 9, 12, 16, 20, 30):
    e = np.fft.ifft2(np.where(trous(d), 0, np.fft.fft2(image))).real - piece
    sortie["trame"].append({"rayon": d, "ecart": r(rms(e), 1), "milieu": r(rms(e[milieu]), 2), "pire": r(abs(e).max(), 0), "pire_milieu": r(abs(e[milieu]).max(), 0)})


def rayon(z):
    q = z[128, 128:]
    i = np.flatnonzero(q < 100)[0]
    return i - 1 + (q[i - 1] - 100) / (q[i - 1] - q[i])


F = np.fft.fft2(piece)
D = np.hypot(U, V)
s = 20 / np.sqrt(2 * np.log(2))
dur, doux = np.fft.ifft2(np.where(D <= 20, F, 0)).real, np.fft.ifft2(F * np.exp(-(D**2) / 2 / s**2)).real
sortie["coupure"] = {"dur": [r(dur.max(), 0), r(dur.min(), 0)], "doux": [r(doux.max(), 1), r(doux.min(), 1)], "sigma": r(n / (2 * np.pi * s), 2), "rayon_vrai": r(rayon(piece), 2), "rayon_dur": r(rayon(dur), 2), "rayon_doux": r(rayon(doux), 2)}
# Bord courbe : le contour à mi-hauteur recule de σ²/(2R).
sortie["recul"] = [{"sigma": q, "recul": r(60 - rayon(gaussian_filter(piece, q, truncate=6)), 2)} for q in (3, 5)]
# Petit disque, R = 5 et σ = 3, sur une grille 10 fois plus fine.
yy, xx = np.mgrid[-230:231, -230:231]
q = gaussian_filter(np.clip(50.5 - np.hypot(xx, yy), 0, 1), 30, truncate=6)[230, 230:]
i = np.flatnonzero(q < 0.5)[0]
sortie["petit_disque"] = r(5 - (i - 1 + (q[i - 1] - 0.5) / (q[i - 1] - q[i])) / 10, 2)
g = np.exp(-((np.arange(15) - 7) ** 2) / 18)
g /= g.sum()
direct = signal.convolve2d(image, np.outer(g, g), "same")
lignes = signal.convolve2d(signal.convolve2d(image, g[None, :], "same"), g[:, None], "same")
sortie["separable"] = bool(abs(direct - lignes).max() < 1e-9)
uni = np.full((64, 64), 100.0)
sortie["bords"] = {q: [r(z[32, 0], 0), r(z[0, 0], 0), r(z[32, 13], 1)] for q in ("constant", "reflect") for z in [gaussian_filter(uni, 3, mode=q)]}
v1, v2 = np.array([0, 0, 9.0]), np.array([0, 9.0, 0])
sortie["mediane"] = [float(np.median(v1)), float(np.median(v2)), float(np.median(v1 + v2))]
print(json.dumps(sortie, indent=1))
