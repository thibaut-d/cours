import numpy as np

hasard = np.random.default_rng(2026)
b, sigma, series = 0.10, 0.30, 4000  # °C, °C

def erreur(bruit):
    moyenne = b + bruit.mean(axis=1)
    return np.sqrt(np.mean(moyenne**2))

for n in (1, 4, 16, 100, 400):
    neuf = sigma * hasard.normal(size=(series, n))
    lie = neuf.copy()
    for k in range(1, n):
        lie[:, k] = 0.9 * lie[:, k - 1] + np.sqrt(1 - 0.9**2) * neuf[:, k]
    formule = np.sqrt(b**2 + sigma**2 / n)
    print(f"n = {n:3d} : {formule:.3f}  {erreur(neuf):.3f}  {erreur(lie):.3f} °C")
