import numpy as np

fs = 24  # Hz
t = np.arange(6) / fs

def fantome(f):
    return f - fs * np.round(f / fs)

for f in (22, 46, -2, 26):
    z = np.exp(2j * np.pi * f * t)
    angle = np.degrees(np.angle(z))
    print(f"{f:3d} Hz -> {fantome(f):z3.0f} Hz :", " ".join(f"{a:z5.0f}°" for a in angle))
