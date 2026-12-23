import numpy as np

dt = 0.001  # s
t = (np.arange(20000) + 0.5) * dt

def position(c):  # cm, m = 1 kg, k = 100 N/m
    a = c / 2
    b = np.sqrt(100 - a**2)
    return 5 * np.exp(-a * t) * (np.cos(b * t) + a / b * np.sin(b * t))

def spectre(x, f):
    return abs(np.sum(x * np.exp(-2j * np.pi * f * t)) * dt)

for f in (0, 1, 1.43, 1.59, 1.75, 2, 3):
    u, v = spectre(position(2), f), spectre(position(4), f)
    print(f"{f:4.2f} Hz : {u:5.2f}  {v:5.2f} cm.s")
