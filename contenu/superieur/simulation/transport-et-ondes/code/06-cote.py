import numpy as np

dx, dt = 0.1, 0.5
x = np.arange(201) * dx

for v in (0.1, -0.1):
    Co = abs(v) * dt / dx
    T = np.where(abs(x - 10) < 1.51, 10.0, 0.0)
    W = T.copy()
    s = 1 if v > 0 else -1
    for n in range(100):
        T = T - Co * (T - np.roll(T, s))
        W = W - Co * (np.roll(W, -s) - W)
    print(f"v = {v:4.1f} m/s:", f"{(x * T).sum() / T.sum():4.1f} m", abs(W).max() > 1000)
