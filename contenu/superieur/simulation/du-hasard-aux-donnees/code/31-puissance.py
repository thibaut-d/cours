import numpy as np

rng = np.random.default_rng(1)
sigma, runs = 0.2, 100000


def alarms(offset, n):
    error = sigma / np.sqrt(n)
    means = 20 + offset + error * rng.standard_normal(runs)
    z = (means - 20) / error
    return np.mean(np.abs(z) > 1.96)


for n in [5, 32, 100]:
    rates = [alarms(offset, n) for offset in (0, 0.05, 0.1)]
    print(f"n = {n:3d}:", *[f"{r:4.0%}" for r in rates])
