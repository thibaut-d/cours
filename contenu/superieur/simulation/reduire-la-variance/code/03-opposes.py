import numpy as np

def janvier(G, T_d, Q):
    T, E = 20.0, 0.0
    for t in range(48):
        dehors = T_d + 4 * np.cos(np.pi * (t - 15) / 12)
        libre = T + (4 * Q * (10 <= t % 24 < 16) - G * (T - dehors)) / 400
        E += (t >= 24) * 400 * np.maximum(0, 20 - libre)
        T = np.maximum(20, libre)
    return 0.006 * E

def mi_saison(G, T_d, Q):
    return 0.024 * np.abs(G * (20 - T_d) - Q)

rng = np.random.default_rng(2026)
z, u = rng.normal(size=(2, 100_000)), rng.random(100_000)
for f, m, s in ((janvier, 5, 1.5), (mi_saison, 15, 4)):
    y1 = f(40 + 4 * z[0], m + s * z[1], 100 + 200 * u)
    y2 = f(40 - 4 * z[0], m - s * z[1], 300 - 200 * u)
    rho = np.corrcoef(y1, y2)[0, 1]
    print(f"{y1.mean():5.1f}  s = {y1.std():4.1f}  rho = {rho:+.4f}  gain = {1 / (1 + rho):.2g}")
