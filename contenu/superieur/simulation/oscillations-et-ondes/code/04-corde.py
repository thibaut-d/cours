import numpy as np

FT, mu = 40, 0.1
v = (FT / mu) ** 0.5
print(f"v = {v:.1f} m/s")

def y(x, t, u):
    return 0.02 * np.exp(-((x - u * t) / 0.2) ** 2)

t, h, dt = 0.05, 1e-3, 1e-5
for u in [10, 20, 30]:
    x = u * t + 0.05
    now = y(x, t, u)
    curve = (y(x + h, t, u) - 2 * now + y(x - h, t, u)) / h**2
    acc = (y(x, t + dt, u) - 2 * now + y(x, t - dt, u)) / dt**2
    print(f"u = {u} m/s: {mu * acc:7.1f} {FT * curve:7.1f} N/m")
