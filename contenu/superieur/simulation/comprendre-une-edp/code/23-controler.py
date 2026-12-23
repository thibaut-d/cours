import numpy as np

alpha, L = 8e-7, 0.20
x, h = np.linspace(0, L, 201), 0.001      # un point par mm
n = np.arange(1, 2001)[:, None]

def T(t, puissance=2, coef=30, froid=5, chaud=20):
    vitesse = alpha * np.pi**2 / L**2 * n**puissance
    ondes = coef / (n * np.pi) * np.sin(n * np.pi * x / L) * np.exp(-vitesse * t)
    return froid + (chaud - froid) * x / L + ondes.sum(axis=0)

for nom, faute in [("juste", {}), ("n", {"puissance": 1}), ("15", {"coef": 15}), ("20-5", {"froid": 20, "chaud": 5})]:
    a, b, c = (T(t, **faute) for t in (3590, 3600, 3610))
    dt = (c - a)[1:-1] / 20
    dxx = (b[2:] - 2 * b[1:-1] + b[:-2]) / h**2
    equation = 3600 * abs(dt - alpha * dxx).max()
    bords = max(abs(b[0] - 5), abs(b[-1] - 20))
    depart = abs(T(0, **faute)[20:] - 20).max()
    print(f"{nom:5} : {equation:6.2f} °C/h {bords:6.2f} °C {depart:6.2f} °C")
