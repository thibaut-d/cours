import numpy as np

alpha, L = 8e-7, 0.20
dx, dt = 0.01, 60.0
r = alpha * dt / dx**2

T = np.full(21, 20.0)
T[0] = 5.0

for n in range(1, 361):
    T[1:-1] += r * (T[2:] - 2 * T[1:-1] + T[:-2])
    if n in (60, 120, 360):
        print(f"{n // 60} h", T[[1, 5, 10, 15]].round(2))
