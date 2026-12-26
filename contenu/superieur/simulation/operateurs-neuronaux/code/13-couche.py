import numpy as np

def couche(v):
    N = len(v)
    C = np.fft.rfft(v) / N
    R = np.array([1, -1j])
    Y = np.zeros(N // 2 + 1, complex)
    Y[:2] = R * C[:2]
    loin = np.fft.irfft(Y * N, N)
    z = loin - v
    return loin, z, np.tanh(z)

for N in (4, 8):
    x = np.arange(N) / N
    v = 2 + np.cos(2 * np.pi * x)
    for nom, t in zip(("v", "loin", "z", "h"), (v, *couche(v))):
        print(f"{nom:4}", *(f"{a + 0.0:z5.2f}" for a in t[:: N // 4]))
