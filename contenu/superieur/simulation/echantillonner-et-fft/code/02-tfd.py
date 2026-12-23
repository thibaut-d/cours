import numpy as np

fs, N = 16, 32  # Hz, points
m = np.arange(N)
t = m / fs
x = 3 + 2 * np.cos(2 * np.pi * 2 * t) + np.sin(2 * np.pi * 5 * t)

k = np.arange(N)
W = np.exp(-2j * np.pi * np.outer(k, m) / N)
X = W @ x
print(f"{abs(X - np.fft.fft(x)).max():.4f}")

for k in (0, 1, 4, 5, 10, 22, 28):
    f = np.fft.fftfreq(N, 1 / fs)[k]
    print(f"k = {k:2d} : {f:4.1f} Hz  {abs(X[k]):4.1f}  {abs(X[k]) / N:.2f}")
