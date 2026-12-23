import numpy as np

rng = np.random.default_rng(2026)
N = 100000


def f(x):
    return 6 * x * (1 - x)


print("  M   OK     0.4-0.6 h")
for M in [1.5, 3.0, 1.2]:
    x = rng.random(N)
    y = M * rng.random(N)
    garde = x[y <= f(x)]
    milieu = np.mean(np.abs(garde - 0.5) < 0.1)
    print(f"{M:.1f}  {len(garde) / N:4.0%}  {milieu:7.1%}")
print(f"  f        {0.296:7.1%}")
