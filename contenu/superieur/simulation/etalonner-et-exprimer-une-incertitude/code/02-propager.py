import numpy as np

def propager(f, entrees, u):
    y, var = f(*entrees), 0
    for i, ui in enumerate(u):
        autre = list(entrees)
        autre[i] += ui / 1000
        c = (f(*autre) - y) / (ui / 1000)
        var += (c * ui) ** 2
    return y, np.sqrt(var)

def verifier(f, entrees, u):
    hasard = np.random.default_rng(2026)
    y = f(*[hasard.normal(e, ui, 1_000_000) for e, ui in zip(entrees, u)])
    return y.mean(), y.std()

chauffage = lambda G, T, dehors: G * (T - dehors)
regle = lambda L, angle: L * np.cos(np.radians(angle))
for f, entrees, u in ((chauffage, (40, 20, 5), (2, 0.15, 0.3)), (regle, (1000, 0), (0.1, 3))):
    print("%.1f ± %.1f   %.1f ± %.1f" % (*propager(f, entrees, u), *verifier(f, entrees, u)))
