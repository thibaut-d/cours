import numpy as np

rng = np.random.default_rng(2026)
x = np.linspace(-4.4, 4.4, 401)
phi = 2 * np.pi * x / 2.2


def contraste(I):
    return (I.max() - I.min()) / (I.max() + I.min())


print(f"same source: {contraste(abs(1 + np.exp(1j * phi)) ** 2):.3f}")
for n in (1, 100, 10_000):
    I = np.zeros_like(x)
    for saut in rng.uniform(0, 2 * np.pi, n):
        I += abs(1 + np.exp(1j * (phi + saut))) ** 2 / n
    print(f"two lamps, {n:6d} jumps: {contraste(I):.3f}")
