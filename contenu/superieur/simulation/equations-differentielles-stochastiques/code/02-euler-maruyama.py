import numpy as np

tau, s, cible = 10, 0.5, 20  # h, °C/√h, °C
h, M = 0.5, 5000
hasard = np.random.default_rng(2026)

u = np.full(M, 15.0)
print(" t (h)  m (°C)   exact  σ (°C)   exact")
for n in range(1, 201):
    pente = -(u - cible) / tau
    dW = np.sqrt(h) * hasard.standard_normal(M)
    u = u + pente * h + s * dW
    t = n * h
    if t in (10, 25, 100):
        m = 20 - 5 * np.exp(-t / tau)
        e = s * np.sqrt(tau / 2 * (1 - np.exp(-2 * t / tau)))
        print(f"{t:6.0f} {u.mean():7.2f} {m:7.2f} {u.std():7.2f} {e:7.2f}")
