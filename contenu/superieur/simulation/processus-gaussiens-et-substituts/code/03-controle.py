import numpy as np

x = np.arange(20, 121, 20.0)
y = np.array([96.16, 91.90, 90.00, 92.92, 91.75, 98.77])  # six nuits, dB

def rho(a, b, l):
    return np.exp(-((a[:, None] - b) / l) ** 2 / 2)

for l in (20, 10):
    z = []
    for i in range(6):
        r = np.arange(6) != i  # toutes les nuits sauf une
        k = 9 * rho(x[i:i + 1], x[r], l)[0]
        w = np.linalg.solve(9 * rho(x[r], x[r], l) + 1e-5 * np.eye(5), k)
        m1, u1 = 94 + w @ (y[r] - 94), np.sqrt(9 - w @ k)
        z.append((y[i] - m1) / u1)
    print(f"l = {l} cm ", " ".join(f"{v:5.1f}" for v in z), "  >1.96:", sum(abs(v) > 1.96 for v in z))
