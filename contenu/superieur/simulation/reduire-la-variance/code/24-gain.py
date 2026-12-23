import numpy as np
from scipy.stats import f, norm, qmc

def janvier(G, T_d, Q):
    T, E = 20.0, 0.0
    for t in range(48):
        dehors = T_d + 4 * np.cos(np.pi * (t - 15) / 12)
        libre = T + (4 * Q * (10 <= t % 24 < 16) - G * (T - dehors)) / 400
        E += (t >= 24) * 400 * np.maximum(0, 20 - libre)
        T = np.maximum(20, libre)
    return 0.006 * E

def variance(tirer, essais=400):
    u = np.stack([tirer() for _ in range(essais)])
    y = janvier(norm.ppf(u[..., 0], 40, 4), norm.ppf(u[..., 1], 5, 1.5), 100 + 200 * u[..., 2])
    return y.mean(axis=1).var(ddof=1)

rng = [np.random.default_rng(graine) for graine in (2026, 2027, 2028)]
simple = variance(lambda: rng[0].random((64, 3)))
latin = variance(lambda: qmc.LatinHypercube(3, rng=rng[1]).random(64))
sobol = variance(lambda: qmc.Sobol(3, rng=rng[2]).random_base2(6))
F = f.ppf(0.975, 399, 399)
print(f"{np.sqrt(simple):.3f} €")
for v in (latin, sobol):
    gain = simple / v
    print(f"{np.sqrt(v):.3f} €   gain {gain:3.0f}   [{gain / F:3.0f} ; {gain * F:3.0f}]")
