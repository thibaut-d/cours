import numpy as np

rng = np.random.default_rng(2026)
T = 50_000  # min


def rapport(t):
    N, _ = np.histogram(t, bins=np.arange(0, T + 1, 5))
    return f"{N.mean():.2f}  {N.var():.2f}  {N.var() / N.mean():.2f}"


ecarts = rng.exponential(1 / 0.8, size=60_000)
seuls = np.cumsum(ecarts)
paires = np.repeat(np.cumsum(2 * ecarts), 2)
print("1:", rapport(seuls[seuls < T]))
print("2:", rapport(paires[paires < T]))
