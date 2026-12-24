import numpy as np

rng = np.random.default_rng(2026)
n = 1_000_000
a = rng.exponential(1.25, n)  # min
durees = {
    "1 min    ": np.ones(n),
    "exp      ": rng.exponential(1.0, n),
    "0.5 / 5.5": np.where(rng.random(n) < 0.9, 0.5, 5.5),
}
for nom, s in durees.items():
    v = s.std() / s.mean()
    w, total = 0.0, 0.0
    for x in (s - np.roll(a, -1)).tolist():
        total += w
        w = max(0.0, w + x)
    pk = 4 * (1 + v**2) / 2
    print(f"{nom}  v = {v:.2f}  {total / n:.2f} min  ({pk:.2f})")
