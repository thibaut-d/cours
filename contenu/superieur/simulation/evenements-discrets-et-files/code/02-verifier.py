import numpy as np

rng = np.random.default_rng(2026)
n = 200
A = rng.exponential(1.0, n)  # min
B = rng.gamma(4.0, 0.25, n)  # min
for nom, s in [("A", A), ("B", B)]:
    m = s.mean()
    v = s.std(ddof=1) / m
    longs = np.mean(s > 2 * m)
    print(f"{nom}  {m:.2f} min  v = {v:.2f}  > 2m: {longs:.1%}")
print(f"exp         v = 1.00  > 2m: {np.exp(-2):.1%}")
