import numpy as np

dt = 0.001  # s
t = (np.arange(30000) + 0.5) * dt
x = np.where(t < 1, 1.0, 0.0)
h = np.exp(-t)
y = np.where(t < 1, 1 - np.exp(-t), (np.e - 1) * np.exp(-t))

def F(s, f):
    return np.sum(s * np.exp(-2j * np.pi * f * t)) * dt

for f in (0, 0.25, 0.5, 1, 1.5):
    Y, P, Q = F(y, f), F(x, f) * F(h, f), F(x * h, f)
    print(f"{f:4.2f} Hz : {abs(Y):.4f} {abs(P):.4f}  {abs(Y - P):.4f}  {abs(Q):.4f}")
