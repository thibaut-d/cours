import numpy as np
from scipy.interpolate import BarycentricInterpolator

f = lambda t: 20 + 5 / (1 + (t - 5)**2)  # °C, t en heures
x = np.linspace(0, 10, 1001)

def ecart(t):
    p = BarycentricInterpolator(t, f(t))
    return np.max(np.abs(p(x) - f(x)))

for n in (4, 6, 8, 10, 12):  # degré ; n + 1 points
    k = np.arange(n + 1)
    reguliers = 10 * k / n
    tcheb = 5 - 5 * np.cos(np.pi * k / n)
    print(f"{n + 1:2d} : {ecart(reguliers):5.1f} {ecart(tcheb):5.1f} °C")
