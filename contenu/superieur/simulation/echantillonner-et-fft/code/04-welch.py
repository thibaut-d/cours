import numpy as np
from scipy.signal import periodogram, welch

fs = 100  # Hz
rng = np.random.default_rng(2026)
x = rng.normal(0, 0.2, 100000)  # cm

def bilan(S):  # cm2/Hz
    S = S[2:-1]
    return f"{S.mean():.5f} cm2/Hz  {S.std() / S.mean():.2f}"

for N in (1000, 10000, 100000):
    f, S = periodogram(x[:N], fs)
    print(f"{N / fs:5.0f} s : {bilan(S)}")

for L in (10000, 1000, 100):
    f, S = welch(x, fs, nperseg=L)
    print(f"{f[1]:5.2f} Hz : {bilan(S)}")
