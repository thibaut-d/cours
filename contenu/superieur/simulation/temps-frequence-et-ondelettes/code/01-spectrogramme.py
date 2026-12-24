import numpy as np
from scipy import signal

fs, t = 8000, np.arange(8000) / 8000
note = np.where(t < 0.437, 440, 494)
x = np.sin(2 * np.pi * np.cumsum(note) / fs)
x += np.random.default_rng(2026).normal(0, 0.2, t.size)

fenetre = signal.windows.hann(512, sym=False)
st = signal.ShortTimeFFT(fenetre, hop=128, fs=fs, mfft=4096)
S = st.spectrogram(x)
temps = st.t(x.size)
for p in range(23, 34):
    f = st.f[S[:, p - st.p_min].argmax()]
    print(f"{1000 * temps[p - st.p_min]:4.0f} ms {f:4.0f} Hz")
