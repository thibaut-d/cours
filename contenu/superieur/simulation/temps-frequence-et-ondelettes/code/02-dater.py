import numpy as np

fs, t = 8000, np.arange(8000) / 8000
note = np.where(t < 0.437, 440, 494)
x = np.sin(2 * np.pi * np.cumsum(note) / fs)
x += np.random.default_rng(2026).normal(0, 0.2, t.size)

def pic(y):
    X = np.abs(np.fft.rfft(y * np.hanning(y.size), 2**18))
    return X.argmax() * fs / 2**18

def reste(f, m):
    M = np.c_[np.cos(2 * np.pi * f * t[m]), np.sin(2 * np.pi * f * t[m])]
    return x[m] - M @ np.linalg.lstsq(M, x[m], rcond=None)[0]

f1, f2 = pic(x[:2400]), pic(x[5600:])
erreurs = lambda ms: np.r_[reste(f1, t < ms / 1000), reste(f2, t >= ms / 1000)]
ms = min(range(350, 600), key=lambda c: np.sum(erreurs(c) ** 2))
pres = abs(t - ms / 1000) < 0.02
print(f"{f1:.1f} Hz  {f2:.1f} Hz  {ms} ms")
print(f"{erreurs(ms)[pres].std() / erreurs(ms)[~pres].std():.1f}")
