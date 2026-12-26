import numpy as np

for N in (4, 8, 16, 32, 64):
    x = np.arange(N) / N
    z = np.sin(2 * np.pi * x) - np.cos(2 * np.pi * x)
    C = np.fft.fft(np.tanh(z)) / N
    print(f"N = {N:2}   C1 = {abs(C[1]):.4f}")
