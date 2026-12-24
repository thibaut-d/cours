import numpy as np
from numpy.polynomial import Polynomial

def vraie(t):  # MPa, recette q = 0,5 ; t en jours
    return 140 * np.exp(-1.3) * (1 - np.exp(-5)) * np.exp(0.25 * (1 - np.sqrt(28 / t)))

t = np.geomspace(1, 90, 10)
bruit = np.array([-2.5, 0.8, -6.0, 4.4, 2.0, -0.9, -1.0, 1.0, -0.8, -0.7])
y = vraie(t) + bruit
partout = np.geomspace(1, 90, 201)

rms = lambda v: np.sqrt(np.mean(v**2))
for p in range(1, 11):  # nombre de coefficients
    f = Polynomial.fit(np.log(t), y, p - 1)
    connue = rms(f(np.log(t)) - y)
    neuve = np.sqrt(10 + rms(f(np.log(partout)) - vraie(partout))**2)
    print(f"{p:2d}  connue {connue:4.1f}  neuve {neuve:4.1f} MPa")
