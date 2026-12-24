import numpy as np

q = 2 * np.pi / 500 * np.array([100, 200, 300])  # une "nuit" : dB pour x en cm
def nuit(x):
    s = np.sin(np.outer(x, q) / 100) ** 2
    return 10 * np.log10(np.sum(10 ** np.array([9.8, 10, 9.2]) / (1 + 24.5025 * s), axis=1))

def ln_L(x, y, l):  # Matern 5/2, meilleure amplitude u0
    d = np.sqrt(5) * abs(x[:, None] - x) / l
    G = np.linalg.cholesky((1 + d + d**2 / 3) * np.exp(-d) + 1e-6 * np.eye(len(x)))
    c = np.linalg.solve(G, y - 94)
    u0 = np.sqrt(np.mean(c**2))
    return -len(x) * (np.log(2 * np.pi * u0**2) + 1) / 2 - np.sum(np.log(np.diag(G))), u0

for n in (6, 11):
    x = np.linspace(20, 120, n)
    print(n, " ".join(f"{ln_L(x, nuit(x), l)[0]:6.1f}" for l in (3, 6, 12, 19, 40, 80)))
    l = max(np.geomspace(3, 200, 300), key=lambda l: ln_L(x, nuit(x), l)[0])
    print(f"   l = {l:.0f} cm   u0 = {ln_L(x, nuit(x), l)[1]:.1f} dB")
