import numpy as np

N, R = 32, np.roll
alea = np.random.default_rng(2026)
v1 = alea.normal(size=(N, N))
v2 = alea.normal(size=(N, N))

def bilan(v1, v2):
    return R(v1, -1, 0) - v1 + R(v2, -1, 1) - v2

c = 2 * np.cos(2 * np.pi * np.arange(N) / N)
poids = c[:, None] + c - 4
poids[0, 0] = 1
s = bilan(v1, v2)
print(f"{abs(s).max():.2f}")
q = np.fft.ifft2(np.fft.fft2(s) / poids).real
v1 -= q - R(q, 1, 0)
v2 -= q - R(q, 1, 1)
print(abs(bilan(v1, v2)).max() < 1e-12)
