import numpy as np

v, a, t = 0.03, 1e-4, 50.0

def encre(x, t):
    s2 = 0.075**2 + 2 * a * t
    d = x - 0.47 - v * t + np.arange(-1, 5)[:, None]
    g = np.exp(-d**2 / (2 * s2))
    return 0.075 / s2**0.5 * g.sum(axis=0)

for N in (8, 16, 32):
    x = np.arange(N) / N
    k = np.fft.fftfreq(N, 1 / N)
    w = 2 * np.pi * k
    U = np.fft.fft(encre(x, 0))
    U = U * np.exp((-1j * w * v - a * w**2) * t)
    u = np.fft.ifft(U).real
    e = abs(u - encre(x, t)).max()
    print(N, f"{e:.0e}" if e > 1e-12 else "< 1e-12")
