import numpy as np

u = np.array([1, 2])
b = np.array([14, 23])
t = (b @ u) / (u @ u)
for k in [t - 1, t, t + 1]:
    p = k * u
    e = b - p
    print(p, e, f"{e @ u:5.1f} {np.linalg.norm(e):.2f}")
