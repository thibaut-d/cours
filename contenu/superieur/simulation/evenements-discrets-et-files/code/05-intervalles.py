import numpy as np

rng = np.random.default_rng(2027)
essais, series, jetes, n = 200, 20, 1000, 5000
naif = repl = 0
for e in range(essais):
    a = rng.exponential(1.25, (series, jetes + n))
    s = rng.exponential(1.0, (series, jetes + n))
    x = np.cumsum(s - a, axis=1)
    w = x - np.minimum(np.minimum.accumulate(x, axis=1), 0)
    w = w[:, jetes:]
    m = w.mean(axis=1)
    e1 = 1.96 * w.std() / np.sqrt(w.size)
    e2 = 2.093 * m.std(ddof=1) / np.sqrt(series)
    naif += abs(m.mean() - 4) <= e1
    repl += abs(m.mean() - 4) <= e2
    if e == 0:
        print(f"{m.mean():.2f} ± {e1:.2f} min")
        print(f"{m.mean():.2f} ± {e2:.2f} min")
print(f"{naif / essais:.0%}  {repl / essais:.0%}")
