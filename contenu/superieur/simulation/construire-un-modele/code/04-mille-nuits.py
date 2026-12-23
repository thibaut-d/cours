import numpy as np

rng = np.random.default_rng(25)
t = np.arange(6)  # h après 22 h
vrai = lambda h, tau=10: 5 + 15 * np.exp(-h / tau)
taus = np.arange(5, 20, 0.1)
courbes = np.array([vrai(t, tau) for tau in taus])

erreurs = []
for nuit in range(1000):
    T = vrai(t) + rng.normal(0, 0.2, 6)  # mesures avec bruit
    tau = taus[np.argmin(((courbes - T) ** 2).sum(axis=1))]
    polys = [np.polynomial.Polynomial.fit(t, T, d) for d in range(1, 6)]
    prevus = np.array([vrai(10, tau)] + [p(10) for p in polys])
    erreurs.append(np.abs(prevus - vrai(10)))

for nb, e in zip([1, 2, 3, 4, 5, 6], np.median(erreurs, axis=0)):
    print(f"{nb} param. : {e:6.1f} °C")
