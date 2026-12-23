import numpy as np

def janvier(G, T_d, Q):
    T, E = 20.0, 0.0
    for t in range(48):
        dehors = T_d + 4 * np.cos(np.pi * (t - 15) / 12)
        libre = T + (4 * Q * (10 <= t % 24 < 16) - G * (T - dehors)) / 400
        E += (t >= 24) * 400 * np.maximum(0, 20 - libre)
        T = np.maximum(20, libre)
    return 0.006 * E

rng = np.random.default_rng(2026)
n = 100
G, T_d, Q = rng.normal(40, 4, n), rng.normal(5, 1.5, n), rng.uniform(100, 300, n)
Y, M = janvier(G, T_d, Q), 0.144 * (G * (20 - T_d) - Q)
b, rho = np.cov(Y, M)[0, 1] / M.var(ddof=1), np.corrcoef(Y, M)[0, 1]
reste = Y - b * (M - 57.60)
print(f"M : {M.mean():.2f} €   b = {b:.3f}   rho = {rho:.3f}")
for x in (Y, reste):
    print(f"{x.mean():.2f} ± {1.96 * x.std(ddof=1) / np.sqrt(n):.2f} €")
