import numpy as np

t = np.arange(100) / 10  # heures
bruit = np.random.default_rng(2026).normal(0, 0.2, 100)
y = np.round(5 + 15 * np.exp(-t / 10) + bruit, 1)  # °C

for tau in (5, 6, 10):
    r = y - 5 - 15 * np.exp(-t / tau)
    f = np.exp(-(r / 0.2)**2 / 2) / (0.2 * np.sqrt(2 * np.pi))
    ln_f = -(r / 0.2)**2 / 2 - np.log(0.2 * np.sqrt(2 * np.pi))
    print(f"tau={tau:2} h   {np.prod(f):.1e}   {np.sum(ln_f):9.1f}")
