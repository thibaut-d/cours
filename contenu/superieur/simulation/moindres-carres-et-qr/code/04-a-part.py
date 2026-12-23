import numpy as np
from numpy.polynomial import Polynomial

i = np.arange(100)
t = i / 10  # heures
bruit = np.random.default_rng(2026).normal(0, 0.2, 100)
y = np.round(5 + 15 * np.exp(-t / 10) + bruit, 1)  # °C
u = np.exp(-t / 10)

def rates(x, degre, a_part):  # ajuste sans ces relevés, puis les prédit
    p = Polynomial.fit(x[~a_part], y[~a_part], degre)
    return y[a_part] - p(x[a_part])

rms = lambda e: np.sqrt(np.mean(e**2))
for nom, x, degre in (("t", t, 1), ("t^2", t, 2), ("t^5", t, 5),
                      ("t^9", t, 9), ("u", u, 1)):
    meles = np.concatenate([rates(x, degre, i % 5 == k) for k in range(5)])
    fin = rates(x, degre, i >= 80)
    print(f"{nom:3s}  {rms(meles):.2f}  {rms(fin):.2f} °C")
