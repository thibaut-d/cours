import numpy as np

def top(dx, dt, v=0.1):
    Co = v * dt / dx
    x = np.arange(round(14 / dx) + 1) * dx
    T = 10 * np.exp(-((x - 2) / 0.3) ** 2 / 2)
    for n in range(round(50 / dt)):
        T[1:] = T[1:] - Co * (T[1:] - T[:-1])
    return T.max()

for dt in (0.5, 0.25, 0.1, 0.05):
    print(f"dx = 0.1    m  dt = {dt:<6} s  {top(0.1, dt):.2f}")
print()
for k in (1, 2, 4, 8):
    print(f"dx = {0.1 / k:<6} m  dt = {0.5 / k:<6} s  {top(0.1 / k, 0.5 / k):.2f}")
