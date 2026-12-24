import numpy as np

def goutte(x, s=0.075, c=0.47):
    d = x - c - np.array([[-1], [0], [1]])
    g = np.exp(-d**2 / (2 * s**2))
    return g.sum(axis=0), (-d / s**2 * g).sum(axis=0)

for N in (16, 32):
    x = np.arange(N) / N
    u, pente = goutte(x)
    f = np.fft.fftfreq(N, 1 / N)
    faux = np.arange(N)
    f[N // 2] = 0
    trois = [(np.roll(u, -1) - np.roll(u, 1)) * N / 2]
    for g in (f, faux):
        U = np.fft.fft(u)
        trois.append(np.fft.ifft(2j * np.pi * g * U).real)
    e = [abs(p - pente).max() / 8.087 for p in trois]
    print(N, *(f"{v:.0e}" for v in e))
