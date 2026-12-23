import numpy as np

rng = np.random.default_rng(1)
runs = 20000

print("  n  own causes  shared cause")
for n in [1, 4, 25, 100]:
    alone = 0.2 * rng.standard_normal((runs, n))
    shared = np.sqrt(0.024) * rng.standard_normal((runs, 1))
    own = np.sqrt(0.016) * rng.standard_normal((runs, n))
    linked = shared + own
    a = alone.mean(axis=1).std()
    b = linked.mean(axis=1).std()
    print(f"{n:3d}   {a:.3f} °C     {b:.3f} °C")
