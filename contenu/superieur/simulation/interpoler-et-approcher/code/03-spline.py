import numpy as np
from scipy.interpolate import CubicSpline

f = lambda t: 5 + 15 * np.exp(-t / 10)  # °C, t en heures
t = np.arange(0, 11, 2.5)
x = np.linspace(0, 10, 1001)
pentes = ((1, -1.5), (1, -1.5 * np.exp(-1)))  # °C/h

for nom, bords in (("natural", "natural"), ("not-a-knot", "not-a-knot"),
                   ("clamped", "clamped"), ("(1, f')", pentes)):
    s = CubicSpline(t, f(t), bc_type=bords)
    e = np.abs(s(x) - f(x))
    print(f"{nom:10s} : {np.max(e):.4f} °C")
