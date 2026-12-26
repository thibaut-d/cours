import numpy as np

x = np.linspace(0, 1, 101)
S = np.sin(np.pi * np.outer(x, [1, 2, 4, 8]))    # quatre sinusoïdes
y = S.sum(1)                                     # la courbe à apprendre
rng = np.random.default_rng(2026)
p = rng.normal(0, 4, 30)                         # 30 neurones
b, v, c = -p * rng.uniform(0, 1, 30), rng.normal(0, 1, 30) / 30**0.5, 0.0

for tour in range(10001):
    h = np.tanh(np.outer(x, p) + b)
    u = h @ v + c
    if tour in (100, 1000, 10000):
        print(f"{tour:>5}", *(f"{2 * np.mean(u * s):5.1f}" for s in S.T))
    mu = 2 * (u - y) / 101                       # retour, puis un pas de descente
    mz = np.outer(mu, v) * (1 - h**2)
    p, b = p - 0.03 * (x @ mz), b - 0.03 * mz.sum(0)
    v, c = v - 0.03 * (mu @ h), c - 0.03 * mu.sum()
