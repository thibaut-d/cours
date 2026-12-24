import numpy as np

x = np.full((64, 64), 50.0)  # la mire, en photons
for i, c, l in ((9, 9, 4), (9, 37, 3), (35, 9, 2), (35, 25, 1)):
    for k in range(3):
        x[i:i + 20, c + 2 * k * l:c + 2 * k * l + l] = 300
d = np.minimum(np.arange(64), 64 - np.arange(64))
h = np.exp(-d**2 / (2 * 1.0**2))  # flou de 1 pixel
h = np.outer(h, h) / h.sum()**2
H = np.fft.fft2(h).real
y = np.fft.ifft2(H * np.fft.fft2(x)).real
bruit = np.random.default_rng([2026, 81]).poisson(y)
print(f"{H.min():.4f}")
for photo in (y, np.round(y), bruit):
    z = np.fft.ifft2(np.fft.fft2(photo) / H).real
    print(f"{np.sqrt(np.mean((photo - x)**2)):.0f}  {np.sqrt(np.mean((z - x)**2)):.0f}")
