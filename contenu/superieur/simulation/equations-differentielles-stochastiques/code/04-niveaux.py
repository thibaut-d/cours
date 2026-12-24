import numpy as np

tau, g, y0, T, eps = 10, 0.2, 15, 10, 0.02
hasard = np.random.default_rng(2026)

def ecart(niveau, N):
    n = 8 * 2**niveau
    h, fin, gros = T / n, np.full(N, 15.0), np.full(N, 15.0)
    for _ in range(n // 2):
        a, b = np.sqrt(h) * hasard.standard_normal((2, N))
        fin *= (1 - h / tau + g * a) * (1 - h / tau + g * b)
        gros *= 1 - 2 * h / tau + g * (a + b)
    return fin - gros if niveau else fin

V = np.array([ecart(k, 5000).var() for k in range(6)])
C = np.array([8] + [12 * 2**k for k in range(1, 6)])  # pas par tirage
N = np.ceil(2 / eps**2 * np.sqrt(V / C) * np.sqrt(V * C).sum()).astype(int)
moyennes = [ecart(k, N[k]).mean() for k in range(6)]
for k in range(6):
    print(f"{k}  n = {8 * 2**k:3d}  N = {N[k]:6d}  {moyennes[k]:6.3f} °C")
print(f"Σ = {sum(moyennes):.2f} °C  exact {y0 * np.exp(-1):.2f} °C")
print(f"Σ N·C = {(N * C).sum() / 1e6:.1f}e6")
