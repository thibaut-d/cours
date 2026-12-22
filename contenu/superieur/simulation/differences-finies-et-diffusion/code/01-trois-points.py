import numpy as np

def d2(u, x, h):
    return (u(x - h) - 2 * u(x) + u(x + h)) / h**2

for h in [0.2, 0.1, 0.05]:
    e = d2(np.exp, 0.0, h) - 1.0
    print(f"{h:4} {e:.6f}")
