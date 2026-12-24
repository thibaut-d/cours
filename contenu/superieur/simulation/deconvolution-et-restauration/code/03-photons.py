import numpy as np

x = np.full((64, 64), 50.0)
for i, c, l in ((9, 9, 4), (9, 37, 3), (35, 9, 2), (35, 25, 1)):
    for k in range(3):
        x[i:i + 20, c + 2 * k * l:c + 2 * k * l + l] = 300
d = np.minimum(np.arange(64), 64 - np.arange(64))
h = np.exp(-d**2 / (2 * 2.0**2))
H = np.fft.fft2(np.outer(h, h) / h.sum()**2).real
flou = lambda z: np.fft.ifft2(H * np.fft.fft2(z)).real
y = np.random.default_rng([2026, 81]).poisson(flou(x))
z, arret = np.full((64, 64), y.mean()), 0
for tour in range(1, 1001):
    z = z * flou(y / flou(z))
    ecart = np.sqrt(np.mean((flou(z) - y)**2) / y.mean())
    if ecart <= 1 and not arret:
        arret = tour
    if tour in (1, 10, arret, 100, 1000):
        print(f"{tour:4d}  {ecart:.2f}  {np.sqrt(np.mean((z - x)**2)):3.0f}  {z.max():4.0f}")
