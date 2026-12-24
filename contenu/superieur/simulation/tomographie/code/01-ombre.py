import numpy as np

R, x, photons = 4, 0.2, 10000  # cm, 1/cm
l = (np.arange(8000) + 0.5) / 1000 - 4  # 8000 points, pas de 0.001 cm
for s in (0, 1, 2, 3):
    dedans = s**2 + l**2 <= R**2
    somme = np.sum(x * dedans) * 0.001
    formule = 2 * x * np.sqrt(R**2 - s**2)
    print(f"{s} cm {somme:6.3f} {formule:6.3f} {photons * np.exp(-somme):6.0f}")
