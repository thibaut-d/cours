from math import log10
import numpy as np

def comparaisons(v):
    if len(v) == 1:
        return 0
    m = len(v) // 2
    a, b = v[:m], v[m:]
    reste = np.sum(v > min(a.max(), b.max()))
    return comparaisons(a) + comparaisons(b) + len(v) - reste

rng = np.random.default_rng(4)
c = []
for n in [1000, 10_000, 100_000]:
    c.append(comparaisons(rng.permutation(n)))
    print(n, c[-1])
print(f"{log10(c[1] / c[0]):.2f}")
print(f"{log10(c[2] / c[1]):.2f}")
