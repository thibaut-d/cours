import numpy as np

hasard = np.random.default_rng(2026)
n = 1_000_000
plat = lambda h: hasard.uniform(-h, h, n)
cloche = lambda u: hasard.normal(0, u, n)

commun = cloche(0.088) + plat(0.161) + plat(0.05) + plat(0.025)
avant = plat(1.0) + commun
apres = cloche(0.05) + cloche(0.013) + plat(0.10) + commun
for erreur, u in ((avant, 0.592), (apres, 0.153)):
    for k in (1, 2):
        dedans = np.mean(np.abs(erreur) <= k * u)
        print(f"u_c = {u} °C, k = {k} : {100 * dedans:.1f} %")
