import numpy as np

def gp(x, y, ou, l=20, u0=3, m0=94):  # cm, dB
    rho = lambda d: np.exp(-(d / l) ** 2 / 2)
    K = u0**2 * rho(x[:, None] - x) + 0.003**2 * np.eye(len(x))
    k = u0**2 * rho(ou[:, None] - x)
    G = np.linalg.cholesky(K)
    w = np.linalg.solve(G, k.T)
    m1 = m0 + w.T @ np.linalg.solve(G, y - m0)
    u1 = np.sqrt(u0**2 - np.sum(w**2, axis=0))
    return m1, u1

x, y = np.array([40.0, 60.0]), np.array([91.9, 90.0])
ou = np.array([50.0, 80.0, 200.0])
for n in (1, 2):
    m1, u1 = gp(x[:n], y[:n], ou)
    for a, m, u in zip(ou, m1, u1):
        print(f"n = {n}   {a:3.0f} cm   {m:.2f} dB   u1 = {u:.2f} dB")
