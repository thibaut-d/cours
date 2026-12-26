import numpy as np

f, dt = 0.148, 0.05

def raie(s):
    A = abs(np.fft.rfft(s - s.mean()))
    return np.fft.rfftfreq(len(s), dt)[A.argmax()]

def passages(s):
    k = np.flatnonzero((s[:-1] < 0) & (s[1:] >= 0))
    t = (k - s[k] / (s[k + 1] - s[k])) * dt
    return (len(t) - 1) / (t[-1] - t[0])

for T in 90, 110, 130:
    t = np.arange(round(T / dt)) * dt
    s = np.sin(2*np.pi*f*t + 1) + 0.1 * np.sin(6*np.pi*f*t)
    print(T, f"{1/T:.4f} {raie(s):.4f} {passages(s):.4f}")
