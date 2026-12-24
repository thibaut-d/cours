import numpy as np

t = np.arange(1, 21) / 2  # h
y = np.array([18.62, 17.96, 16.84, 16.89, 16.19, 15.49, 15.00, 14.66, 14.11, 13.69,
              13.48, 13.06, 12.59, 12.23, 11.95, 11.49, 11.23, 11.13, 10.71, 10.21])
tau = np.linspace(2, 40, 3801)
r = y[:, None] - 5 - 15 * np.exp(-t[:, None] / tau)
rho = np.exp(-((t[:, None] - t) ** 2) / (2 * 3**2))
g = t / 4 * np.exp(1 - t / 4)
K = {"0": 0 * rho, "1": rho, "g": np.outer(g, g) * rho}  # sans, libre, physique
for nom, k in K.items():
    G = np.linalg.cholesky(k + 0.2**2 * np.eye(20))
    w = np.linalg.solve(G, r)
    ln_L = -np.sum(w**2, axis=0) / 2
    p = np.exp(ln_L - ln_L.max())
    c = np.cumsum(p) / p.sum()
    print(nom, " ".join(f"{np.interp(q, c, tau):5.1f}" for q in (0.025, 0.5, 0.975)), "h")
