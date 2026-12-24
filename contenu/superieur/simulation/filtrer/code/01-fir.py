import numpy as np
from scipy import signal

fs = 1000  # Hz
passe = np.linspace(0, 10, 201)  # Hz
coupe = np.linspace(45, 500, 4551)  # Hz

def gain(h, f):
    return abs(signal.freqz(h, 1, f, fs=fs)[1])

for fenetre, N in [("boxcar", 101), ("hamming", 101), ("blackman", 101), ("hamming", 87), ("hamming", 89)]:
    h = signal.firwin(N, 27.5, window=fenetre, fs=fs)
    ondulation = 100 * abs(gain(h, passe) - 1).max()
    dB = -20 * np.log10(gain(h, coupe).max())
    print(f"{fenetre:9}{N:4}{ondulation:7.2f} %{dB:6.1f} dB", ondulation <= 1 and dB >= 40)
