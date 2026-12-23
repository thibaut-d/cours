import numpy as np

y = np.array([11, -12, -6, -5, 1, 8, 0, 11, -5, -8, 7, 18, 40, 84, 140, 191, 248, 305, 379, 394,
    381, 388, 355, 357, 356, 324, 334, 295, 311, 273, 264, 241, 241, 211, 235, 234, 278, 329, 388,
    452, 509, 580, 649, 740, 776, 846, 904, 949]) / 100  # °C
t = np.arange(1, 49) / 2
u = np.maximum([t[:, None] - t + 0.5, t[:, None] - t], 0)
montee = 25 * (1 - (10 * np.exp(-u / 10) - np.exp(-u)) / 9)
A = montee[0] - montee[1]

x = np.linalg.solve(A, y)
print(f"{x.min():.1f} {x.max():.1f} kW   écart {np.max(abs(A @ x - y)):.4f} °C")

U, sig, Vt = np.linalg.svd(A)
for k in (1, 4, 12, 30, 48):
    x = Vt[:k].T @ (U.T @ y / sig)[:k]
    print(f"{k:2}  {sig[k - 1]:7.3f}  {0.1 / sig[k - 1]:6.3f} kW   {x.min():5.1f} {x.max():5.1f} kW")
