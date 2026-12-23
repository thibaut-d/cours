import numpy as np

hasard = np.random.default_rng(2026)
n = 100_000

def lire(x):  # x en pas, donc q = 1
    e = np.round(x) - x
    return f"{e.mean():z6.2f} q  {e.std():.2f} q"

print("x = 0...50 q :", lire(np.linspace(0, 50, n)))
print("x = 7.3 q    :", lire(np.full(n, 7.3)))
for sigma in (0.1, 0.3, 0.5, 1.0):
    mesures = np.round(7.3 + sigma * hasard.normal(size=n))
    ecart = mesures.mean() - 7.3
    print(f"σ = {sigma:.1f} q    : {ecart:z6.2f} q  {mesures.std():.2f} q")
