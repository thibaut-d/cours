import numpy as np

rng = np.random.default_rng(2026)
essais = 10000

print("    p       n      OK")
for p in [0.2, 0.001]:
    for n in [100, 1000, 10000]:
        k = rng.binomial(n, p, essais)  # grains dans l'eau
        part = k / n
        marge = 1.96 * np.sqrt(part * (1 - part) / n)
        c = np.mean(np.abs(part - p) <= marge)
        e = 1.96 * np.sqrt(c * (1 - c) / essais)
        print(f"{p:.3f}  {n:6d}  {c:.1%} ± {e:.1%}")
