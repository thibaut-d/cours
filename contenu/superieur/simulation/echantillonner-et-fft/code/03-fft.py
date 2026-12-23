import numpy as np

def fft(x):
    N = len(x)
    if N == 1:
        return x, 0
    P, a = fft(x[0::2])
    Q, b = fft(x[1::2])
    r = np.exp(-2j * np.pi * np.arange(N // 2) / N)
    X = np.concatenate([P + r * Q, P - r * Q])
    return X, a + b + N // 2

rng = np.random.default_rng(2026)
for N in (8, 64, 1024, 2048):
    x = rng.normal(size=N)
    X, c = fft(x)
    d = abs(X - np.fft.fft(x)).max()
    print(f"N = {N:4d} : {N**2:7d}  {c:5d}  {d:.4f}")
