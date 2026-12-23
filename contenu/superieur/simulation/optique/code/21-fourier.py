import numpy as np

lam, a, n = 0.55e-6, 0.2e-3, 4000
s = (np.arange(n) + 0.5) / n * a - a / 2

for L in (2.0, 0.02):
    print(f"L = {L:.2f} m, F = {a**2 / (4 * lam * L):.2f}")
    for q in (0, 0.5, 1, 1.5):
        x = q * lam * L / a
        r = np.sqrt(L**2 + (x - s) ** 2)
        onde = np.exp(2j * np.pi * (r - L) / lam).mean()
        fourier = np.sinc(q)
        print(f"{q:4.1f}  {abs(onde):.3f}  {abs(fourier):.3f}")
