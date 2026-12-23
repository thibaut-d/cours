import numpy as np

y = np.array([11, -12, -6, -5, 1, 8, 0, 11, -5, -8, 7, 18, 40, 84, 140, 191, 248, 305, 379, 394,
    381, 388, 355, 357, 356, 324, 334, 295, 311, 273, 264, 241, 241, 211, 235, 234, 278, 329, 388,
    452, 509, 580, 649, 740, 776, 846, 904, 949]) / 100  # °C
t = np.arange(1, 49) / 2
u = np.maximum([t[:, None] - t + 0.5, t[:, None] - t], 0)
montee = 25 * (1 - (10 * np.exp(-u / 10) - np.exp(-u)) / 9)
A = montee[0] - montee[1]

def tikhonov(beta, L):
    M = np.vstack([A, beta * L])
    Q, R = np.linalg.qr(M)
    return np.linalg.solve(R, Q.T @ np.append(y, np.zeros(len(L))))

petit, lisse = np.eye(48), np.diff(np.eye(48), axis=0)
a, b = tikhonov(0.67, petit), tikhonov(1.71, lisse)
for heure in (3, 7, 8, 12, 18, 21, 23, 24):
    print(f"{heure:2} h  {a[2 * heure - 1]:z5.2f}  {b[2 * heure - 1]:z5.2f} kW")
