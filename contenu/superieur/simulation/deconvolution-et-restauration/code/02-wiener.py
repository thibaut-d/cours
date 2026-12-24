import numpy as np

x = np.full((64, 64), 50.0)
for i, c, l in ((9, 9, 4), (9, 37, 3), (35, 9, 2), (35, 25, 1)):
    for k in range(3):
        x[i:i + 20, c + 2 * k * l:c + 2 * k * l + l] = 300
d = np.minimum(np.arange(64), 64 - np.arange(64))
h = np.exp(-d**2 / (2 * 2.0**2))  # flou de 2 pixels
H = np.fft.fft2(np.outer(h, h) / h.sum()**2).real
fft, inv = np.fft.fft2, lambda Z: np.fft.ifft2(Z).real
y = np.random.default_rng([2026, 81]).poisson(inv(H * fft(x)))
f = 4 * np.sin(np.pi * np.arange(64) / 64)**2
D2 = f[:, None] + f  # |D|² de chaque onde
for beta in (0.01, 0.05, 0.15, 0.5):
    z = inv(H * fft(y) / (H**2 + beta**2 * D2))
    ecart = np.sqrt(np.mean((inv(H * fft(z)) - y)**2) / y.mean())
    p = z[12:26, 37:52].mean(0).reshape(5, 3).mean(1)
    creux = (p[::2].mean() - p[1::2].mean()) / 2.5
    print(f"{beta:.2f}  {ecart:.2f}  {np.sqrt(np.mean((z - x)**2)):4.0f}  {creux:3.0f} %")
