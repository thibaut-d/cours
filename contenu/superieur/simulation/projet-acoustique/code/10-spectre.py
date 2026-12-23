import numpy as np

v, dt = 343, 0.0001              # m/s, s
t = np.arange(0, 1, dt)
for f in (125, 250, 500):
    u = f * t - 3
    s = 10 * np.exp(-u**2) * np.sin(2 * np.pi * u)
    energie = abs(np.fft.rfft(s))**2
    freq = np.fft.rfftfreq(len(t), dt)
    part = np.cumsum(energie) / energie.sum()
    fmax = freq[np.searchsorted(part, 0.99)]
    print(f"{f} Hz : fmax = {fmax:.0f} Hz, {v/fmax:.2f} m, {100*v/fmax/10:.0f} cm")
