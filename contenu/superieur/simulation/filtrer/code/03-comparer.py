import numpy as np
from scipy import signal

fs, t = 1000, np.arange(4000) / 1000
lente = 10 + 3 * np.sin(2 * np.pi * t) + np.sin(2 * np.pi * 8 * t)
choc = 6 * np.exp(-(((t - 2.03) / 0.005) ** 2) / 2)
onde = lambda a, f, c: a * np.sin(2 * np.pi * f * t + c)
bruit = np.random.default_rng(2026).normal(0, 0.05, t.size)
parasite = onde(0.5, 50, 1) + onde(0.15, 150, 2) + bruit
sos = signal.butter(5, 17, output="sos", fs=fs)
deux = [signal.tf2sos(*signal.iirnotch(f, q, fs=fs)) for f, q in ((50, 30), (150, 90))]
filtres = {"0": (lambda x: x, 0), "20 ms": (lambda x: signal.lfilter(np.ones(20) / 20, 1, x), 9.5),
           "FIR 101": (lambda x: signal.lfilter(signal.firwin(101, 27.5, fs=fs), 1, x), 50),
           "Butter 5": (lambda x: signal.sosfilt(sos, x), 31.1),
           "50+150 Hz": (lambda x: signal.sosfilt(np.vstack(deux), x), 0)}
for nom, (filtre, retard) in filtres.items():
    a, b = (np.interp(t + retard / 1000, t, filtre(x)) for x in (lente + parasite, choc))
    ecart = np.sqrt(np.mean((a - lente)[1000:3000] ** 2))
    print(f"{nom:10}{ecart:6.3f} N{b.max():6.2f} N{abs(b[2130:]).max():6.2f} N")
