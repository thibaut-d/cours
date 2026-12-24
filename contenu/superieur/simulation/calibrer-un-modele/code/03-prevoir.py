import numpy as np

t = np.arange(1, 21) / 2  # h
y = np.array([18.62, 17.96, 16.84, 16.89, 16.19, 15.49, 15.00, 14.66, 14.11, 13.69,
              13.48, 13.06, 12.59, 12.23, 11.95, 11.49, 11.23, 11.13, 10.71, 10.21])
tau, ou = np.linspace(2, 40, 3801), np.array([6.0, 12, 24])
modele = lambda t: 5 + 15 * np.exp(-t[:, None] / tau)
for u0 in (1.0, 0.3):
    g = lambda t: u0 * t / 4 * np.exp(1 - t / 4)
    k = lambda a, b: np.outer(g(a), g(b)) * np.exp(-((a[:, None] - b) ** 2) / 18)
    A = np.linalg.solve(k(t, t) + 0.2**2 * np.eye(20), k(t, ou)).T
    r = y[:, None] - modele(t)
    S = np.sum(r * np.linalg.solve(k(t, t) + 0.2**2 * np.eye(20), r), axis=0)
    p = np.exp(-(S - S.min()) / 2)
    p /= p.sum()
    m = modele(ou) + A @ r  # une prevision par tau
    m1 = m @ p
    u1 = np.sqrt(m**2 @ p - m1**2 + np.diag(k(ou, ou) - A @ k(t, ou)))
    print(f"u0 = {u0}", " ".join(f"{a:6.1f} +- {1.96 * b:.1f}" for a, b in zip(m1, u1)), "C")
