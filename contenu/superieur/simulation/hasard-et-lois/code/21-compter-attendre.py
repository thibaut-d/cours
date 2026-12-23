import numpy as np

rate = 0.8  # /min
rng = np.random.default_rng(1)

gaps = rng.exponential(1 / rate, size=80000)  # min
times = np.cumsum(gaps)
box = (times // 5).astype(int)  # 5 min
counts = np.bincount(box)[:-1]

print(f"gaps: mean = {gaps.mean():.2f} min")
print(f"counts: mean = {counts.mean():.2f}")
print(f"counts: variance = {counts.var():.2f}")
for k in (0, 4, 8):
    print(f"P(N = {k}) = {np.mean(counts == k):.3f}")
