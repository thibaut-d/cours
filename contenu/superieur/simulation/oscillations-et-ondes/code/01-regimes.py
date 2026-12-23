import numpy as np

m, k = 1, 100
t = np.linspace(0, 6, 60001)
for c in [2, 10, 20, 25, 50]:
    zeta = c / (2 * (m * k) ** 0.5)
    s1, s2 = np.roots([m, c, k])
    if c == 20:
        x = 5 * (1 + 10 * t) * np.exp(-10 * t)
    else:
        x = (5 * (s2 * np.exp(s1 * t) - s1 * np.exp(s2 * t)) / (s2 - s1)).real
    far = t[np.abs(x) > 0.25].max()
    print(f"c = {c:2d} kg/s  zeta = {zeta:.2f}  s = {s1:.2f}, {s2:.2f}")
    print(f"    x(1 s) = {x[10000]:7.4f} cm   |x| < 0.25 cm: {far:.2f} s")
