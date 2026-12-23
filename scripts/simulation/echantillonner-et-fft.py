"""Valeurs de référence de la leçon « Échantillonnage, TFD et FFT » : simulateurs et nombres des cartes.

Écrites dans src/lib/simulateurs/references/echantillonner-et-fft.json par :
node scripts/verifier-code.mjs --ecrire echantillonner-et-fft
Autre méthode que celle du site : la fréquence fantôme est cherchée parmi toutes les fréquences f + p·fs, puis contrôlée sur les
points ; le mouvement de la roue est cherché en comparant chaque rayon à tous ceux de l’image d’avant.
"""
import json

import numpy as np
from scipy.integrate import quad
from scipy.signal import periodogram, welch


def lente(f, fs):
    """Fréquences les plus lentes parmi f + p·fs : une seule, ou deux opposées au cas limite."""
    c = [f + p * fs for p in range(-50, 51)]
    bas = min(abs(v) for v in c)
    s = [v for v in c if abs(abs(v) - bas) < 1e-9]
    t = np.arange(40) / fs
    for v in s:
        assert np.allclose(np.exp(2j * np.pi * v * t), np.exp(2j * np.pi * f * t))
    return s


courbes = []
for f in (30, 50, 70):
    for fs in (40, 60, 80, 100, 120):
        s = lente(f, fs)
        courbes.append(dict(f=f, fs=fs, limite=len(s) > 1, lente=float(s[0])))

roues = []
for v in (1, 2.75, 3, 3.25):
    for c in (24, 48):
        ecarts = [(360 * v / c - 45 * k + 180) % 360 - 180 for k in range(8)]
        bas = min(abs(e) for e in ecarts)
        s = [e for e in ecarts if abs(abs(e) - bas) < 1e-9]
        roues.append(dict(v=v, c=c, limite=len(s) > 1, degres=round(s[0], 9) + 0.0, tours=round(s[0] * c / 360, 9) + 0.0))

# Nombres des cartes
X = lambda f: 5 * (2j * np.pi * f + 2) / ((2j * np.pi * f) ** 2 + 4j * np.pi * f + 100)
b = np.sqrt(99)
total = quad(lambda t: (5 * np.exp(-t) * (np.cos(b * t) + np.sin(b * t) / b)) ** 2, 0, 20, limit=500)[0]
au_dela = {str(F): round(100 * (1 - 2 * quad(lambda f: abs(X(f)) ** 2, 0, F, limit=500)[0] / total), 1) for F in (5, 50)}

N, fs = 128, 32
t = np.arange(N) / fs
hann = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)
masse = 5 * np.cos(10 * t)
petite = 0.05 * np.cos(2 * np.pi * 6 * t)
dose = lambda x, w: 2 * abs(np.fft.rfft(x * w)) / w.sum()
fuite = {n: dict(cases_4_a_9=[round(float(v), 2) for v in dose(masse, w)[4:10]], masse_a_6Hz=round(float(dose(masse, w)[24]), 4), somme_a_6Hz=round(float(dose(masse + petite, w)[24]), 3)) for n, w in (("sans", np.ones(N)), ("hann", hann))}


def bosses(D, phase=0.0, zeros=8192):
    n = round(32 * D)
    u = np.arange(n) / 32
    A = abs(np.fft.rfft(np.cos(2 * np.pi * 2 * u) + np.cos(2 * np.pi * 2.3 * u + phase), zeros))
    f = np.fft.rfftfreq(zeros, 1 / 32)
    return [round(float(f[i]), 2) for i in range(1, len(f) - 1) if 1.7 < f[i] < 2.7 and A[i] > A[i - 1] and A[i] >= A[i + 1] and A[i] > A.max() / 2]


def separer(ecart, D, avec_hann):
    """Deux raies égales, 16 décalages de départ : nombre de fois où une seule bosse paraît, pire creux / sommet, pire erreur de place (Hz)."""
    n = round(400 * D)
    u = np.arange(n) / 400
    w = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(n) / n) if avec_hann else np.ones(n)
    f = np.fft.rfftfreq(64 * n, 1 / 400)
    zone = (f > 100 - ecart / 2) & (f < 100 + 1.5 * ecart)
    une, creux, erreur = 0, 0.0, 0.0
    for p in range(16):
        A = abs(np.fft.rfft((np.cos(200 * np.pi * u) + np.cos(2 * np.pi * (100 + ecart) * u + np.pi * p / 8)) * w, 64 * n))[zone]
        g = f[zone]
        s = [i for i in range(1, len(A) - 1) if A[i] > A[i - 1] and A[i] >= A[i + 1] and A[i] > A.max() / 2]
        if len(s) < 2:
            une += 1
            continue
        creux = max(creux, A[s[0]:s[-1]].min() / min(A[s[0]], A[s[-1]]))
        erreur = max(erreur, abs(g[s[0]] - 100), abs(g[s[-1]] - 100 - ecart))
    return dict(ecart_fois_D=round(ecart * D, 2), une_bosse_sur_16=une, pire_creux=round(float(creux), 2), pire_erreur_Hz=round(float(erreur), 2))


u4 = np.arange(1600) / 400
hann4 = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(1600) / 1600)
cases4 = dose(np.cos(200 * np.pi * u4) + np.cos(201 * np.pi * u4), hann4)[399:404]  # 99,75 à 100,75 Hz, départ commun
demi_tour = 5 * np.sin(2 * np.pi * 6.5 * np.arange(N) / N)  # nul aux deux bords, mais la pente se casse
rng = np.random.default_rng(2026)
bruit = rng.normal(0, 0.2, 100000)
disp = lambda S: round(float(S[2:-1].std() / S[2:-1].mean()), 2)
cercle = np.fft.ifft(np.fft.fft([4, 0, 2]) * np.fft.fft([1, 0.5, 0.25])).real
long = np.fft.ifft(np.fft.fft([4, 0, 2], 8) * np.fft.fft([1, 0.5, 0.25], 8)).real

print(json.dumps(dict(courbes=courbes, roues=roues, cartes=dict(
    energie_au_dela_pct=au_dela, tours_en_4_s=round(40 / (2 * np.pi), 2), fuite=fuite,
    creux_a_mi_case=[round(float(abs(np.sum(w * np.exp(1j * np.pi * np.arange(N) / N))) / w.sum()), 2) for w in (np.ones(N), hann)],
    bosses=dict(deux_s=bosses(2), deux_s_phase_2=bosses(2, 2.0), huit_s=[bosses(8, np.pi * p / 8) for p in range(16)]),
    separer_hann={str(D): separer(0.5, D, True) for D in (4, 5, 6, 8)}, separer_sans={str(D): separer(0.5, D, False) for D in (2, 3, 4)},
    une_bosse_sur_16_a_4_s=sum(len(bosses(4, np.pi * p / 8)) < 2 for p in range(16)),  # 2 et 2,3 Hz, sans fenêtre : écart 1,2/D
    cases_hann_4_s=[round(float(v), 2) for v in cases4], nul_aux_bords_a_6Hz=[round(float(dose(demi_tour, w)[24]), 5) for w in (np.ones(N), hann)],
    flou=[round(float(np.sinc(22 * e)), 2) for e in (1 / 48, 1 / 24)],
    cercle=[round(float(v), 6) + 0.0 for v in cercle], long=[round(float(v), 6) + 0.0 for v in long],
    dispersion=dict(periodogramme=[disp(periodogram(bruit[:n], 100)[1]) for n in (1000, 10000, 100000)], welch=[disp(welch(bruit, 100, nperseg=L)[1]) for L in (10000, 1000, 100)]),
    doses_du_bruit=[round(float((2 * abs(np.fft.rfft(bruit[:n])) / n)[1:-1].mean()), 4) for n in (1000, 4000, 16000)],
    doses_du_bruit_moyenne=[round(float((2 * abs(np.fft.rfft(rng.normal(0, 0.2, (1000, n)))) / n)[:, 1:-1].mean()), 4) for n in (1000, 4000)],
    pic_sinus=[round(float(periodogram(5 * np.cos(2 * np.pi * 2 * np.arange(100 * d) / 100), 100)[1].max()), 3) for d in (1, 2, 4)])), ensure_ascii=False, indent=1))
