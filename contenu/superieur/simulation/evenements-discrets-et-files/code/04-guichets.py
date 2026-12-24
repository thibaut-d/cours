from collections import deque
from heapq import heappush, heappop
import numpy as np

rng = np.random.default_rng(2026)
n = 200_000
for c in [1, 2, 4]:
    arrive = np.cumsum(rng.exponential(1 / (0.8 * c), n)).tolist()
    duree = rng.exponential(1.0, n).tolist()
    h = [(t, +1, i) for i, t in enumerate(arrive)]
    file, libres, total = deque(), c, 0.0
    while h:
        t, s, i = heappop(h)
        if s == +1:
            file.append(i)
        else:
            libres += 1
        if libres and file:
            k = file.popleft()
            libres -= 1
            total += t - arrive[k]
            heappush(h, (t + duree[k], -1, k))
    print(f"c = {c}  {total / n:.2f} min")
