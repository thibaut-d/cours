import numpy as np

rng = np.random.default_rng(1)
mu = sigma = 1.25  # min
runs = 40000

print("  n   low   high")
for n in [1, 4, 30, 100]:
    waits = rng.exponential(mu, size=(runs, n))
    means = waits.mean(axis=1)
    z = (means - mu) / (sigma / np.sqrt(n))
    low = np.mean(z < -1.96)
    high = np.mean(z > 1.96)
    print(f"{n:3d}  {low:4.1%}  {high:4.1%}")
print(f"  ∞  {0.025:4.1%}  {0.025:4.1%}")
