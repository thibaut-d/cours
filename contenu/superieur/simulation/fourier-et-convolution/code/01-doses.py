import numpy as np

T = 1 / 110  # s
M = 2000
dt = T / M
t = (np.arange(M) + 0.5) * dt
x = np.where(t < T / 2, 1.0, -1.0)

for n in range(1, 8):
    angle = 2 * np.pi * n * t / T
    A = 2 / T * np.sum(x * np.cos(angle)) * dt
    B = 2 / T * np.sum(x * np.sin(angle)) * dt
    print(f"{110 * n} Hz : A = {A:z6.3f}  B = {B:z6.3f}")
