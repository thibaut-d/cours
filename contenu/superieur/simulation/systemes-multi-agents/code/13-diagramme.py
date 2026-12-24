import numpy as np


def route(N, p, L=1000, R=20):  # R routes de 7,5 km à la fois, une par ligne
    h = np.random.default_rng(2026)
    x = np.tile(np.arange(N) * L // N, (R, 1))
    v, avance, arret = np.zeros((R, N), int), 0, 0
    for t in range(2000):
        d = (np.roll(x, -1, axis=1) - x - 1) % L
        v = np.minimum(np.minimum(v + 1, 5), d)
        v = np.maximum(v - (h.random((R, N)) < p), 0)
        x = (x + v) % L
        if t >= 1000:
            avance, arret = avance + v.sum(), arret + (v == 0).sum()
    return 3600 * avance / (1000 * L * R), 100 * arret / (1000 * N * R)


for N in (75, 105, 113, 150, 225, 300):
    q, a = route(N, 0.3)
    print(f"{N / 7.5:4.0f} /km  {q:5.0f} /h  {a:4.1f} %    p = 0 : {3600 * min(5 * N / 1000, 1 - N / 1000):4.0f} /h")
