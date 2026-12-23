import numpy as np

hasard = np.random.default_rng(2026)
n = 10_000
G = hasard.normal(40, 4, n)
C, dt = 1.44e6, 60
T = np.full(n, 8.0)
duree = np.full(n, np.inf)
for pas in range(1, 72 * 60 + 1):
    T += dt * (600 - G * (T - 5)) / C
    arrive = (T >= 18) & np.isinf(duree)
    duree[arrive] = pas / 60

duree = np.sort(duree)
for part in (0.025, 0.5, 0.9, 0.975):
    print(f"{100 * part:4.1f} % : {duree[round(n * part) - 1]:5.1f} h")
print(f"> 72 h : {100 * np.mean(np.isinf(duree)):.1f} %")
