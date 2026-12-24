import numpy as np

n = 256  # pixels
y, x = np.mgrid[:n, :n]
piece = 50 + 100 * np.clip(60.5 - np.hypot(x - 128, y - 128), 0, 1)
image = piece + 20 * np.cos(2 * np.pi * (40.3 * x + 24.4 * y) / n)
F = np.fft.fft2(image)
f = np.fft.fftfreq(n, 1 / n)  # tours par image
u, v = np.meshgrid(f, f)
ecart = lambda e: np.sqrt(np.mean(e**2))
print(f"0: {ecart(image - piece):.1f}")
for rayon in (1, 8, 16, 30):
    trou = np.hypot(u - 40.3, v - 24.4) <= rayon
    trou |= np.hypot(u + 40.3, v + 24.4) <= rayon
    e = np.fft.ifft2(np.where(trou, 0, F)).real - piece
    print(f"{rayon}: {ecart(e):.1f}, centre {ecart(e[32:-32, 32:-32]):.1f}")
