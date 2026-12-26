import math
import numpy as np

n = 4_000_000
T = (5 + np.arange(n) % 151 / 10).astype(np.float32)

for w in (1, 2, 4, 8):
    voies = np.cumsum(T.reshape(-1, w), axis=0)[-1]
    somme = np.cumsum(voies)[-1]
    print(w, f"{somme / n:.3f}")

print("ref", f"{math.fsum(T.tolist()) / n:.3f}")
