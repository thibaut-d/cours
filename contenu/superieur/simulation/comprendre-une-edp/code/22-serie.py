import numpy as np

alpha, L = 8e-7, 0.20

def T(x, t, N):
    n = np.arange(1, N + 1)
    k = n * np.pi / L
    termes = 30 / (n * np.pi) * np.sin(k * x) * np.exp(-alpha * k**2 * t)
    return 5 + 75 * x + termes.sum()

for t, nom in [(0, " 0 min"), (600, "10 min"), (3600, "60 min")]:
    valeurs = [T(0.05, t, N) for N in (1, 3, 10, 100)]
    print(nom, ":", " ".join(f"{v:6.2f}" for v in valeurs), "°C")
