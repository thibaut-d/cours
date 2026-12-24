import numpy as np

fruit = ((0, 0, 4, 0.2), (-0.6, 0.5, 1.2, 0.2), (2.2, -1.2, 0.6, -0.2))  # a, b, R en cm ; x en 1/cm
u = (np.arange(960) - 479.5) / 100  # un point tous les 0.01 cm
a, b = np.meshgrid(u, u)
phi = np.radians(40)
x, y = np.zeros((960, 960)), np.zeros(960)
for a0, b0, R, v in fruit:
    x += v * ((a - a0)**2 + (b - b0)**2 <= R**2)
    s0 = a0 * np.cos(phi) + b0 * np.sin(phi)
    y += 2 * v * np.sqrt(np.maximum(R**2 - (u - s0)**2, 0))
s = a * np.cos(phi) + b * np.sin(phi)
for f in (0, 0.1, 0.25, 0.5):
    Y = np.sum(y * np.exp(-2j * np.pi * f * u)) * 0.01
    X = np.sum(x * np.exp(-2j * np.pi * f * s)) * 0.01**2
    print(f"{f:4.2f} {abs(Y):6.3f} {abs(X):6.3f} {abs(Y - X):7.4f}")
