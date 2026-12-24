import numpy as np


def arrets(vmax, graine, N=150, L=1000, R=20):  # % de voitures arrêtées, 1 000 instants × R routes
    h = np.random.default_rng(graine)
    x, v, s = np.tile(np.arange(N) * L // N, (R, 1)), np.zeros((R, N), int), []
    for t in range(2000):
        d = (np.roll(x, -1, axis=1) - x - 1) % L
        v = np.minimum(np.minimum(v + 1, vmax), d)
        v = np.maximum(v - (h.random((R, N)) < 0.3), 0)
        x = (x + v) % L
        s.append(100 * (v == 0).mean(axis=1))
    return np.array(s[1000:])


a, b, c = arrets(5, 2026), arrets(4, 2026), arrets(4, 2027)
m, m4, autre = (y.mean(axis=0) for y in (a, b, c))  # une moyenne par route
print(f"1  {a[:, 0].mean():5.1f} ± {1.96 * a[:, 0].std(ddof=1) / 1000**0.5:.2f} %")
marge = lambda y: 2.09 * y.std(ddof=1) / 20**0.5  # Student, 20 routes
print(f"20 {m.mean():5.1f} ± {marge(m):.2f} %   {m.min():.1f} … {m.max():.1f} %")
for y in (m4, autre):
    print(f"4 − 5 {(y - m).mean():5.1f} ± {marge(y - m):.2f} %")
