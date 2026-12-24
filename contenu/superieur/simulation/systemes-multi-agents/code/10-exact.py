import numpy as np


def debit(N, tas, L=400, p=0.0):
    h = np.random.default_rng(2026)
    x = np.arange(N) if tas else np.arange(N) * L // N
    v, total = np.zeros(N, int), 0
    for t in range(2000):
        d = (np.roll(x, -1) - x - 1) % L  # cellules vides devant
        v = np.minimum(np.minimum(v + 1, 5), d)  # accélérer, puis freiner
        v = np.maximum(v - (h.random(N) < p), 0)  # ralentir parfois
        x = (x + v) % L  # avancer, toutes ensemble
        total += v.sum() * (t >= 1000)
    return total / (1000 * L)


for N in (30, 60, 90, 120, 200):
    rho = N / 400
    print(f"{N / 3:4.0f} /km  {debit(N, False):.3f}  {debit(N, True):.3f}  {min(5 * rho, 1 - rho):.3f} /s")
