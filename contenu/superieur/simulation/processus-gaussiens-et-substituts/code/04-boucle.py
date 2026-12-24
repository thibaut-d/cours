import numpy as np
from scipy.special import ndtr

q = 2 * np.pi / 500 * np.array([100, 200, 300])  # une "nuit" : dB pour x en cm
nuit = lambda x: 10 * np.log10(np.sum(10 ** np.array([9.8, 10, 9.2]) / (1 + 24.5025 * np.sin(x * q / 100) ** 2)))
rho = lambda a, b: np.exp(-((a[:, None] - b) / 15) ** 2 / 2)

ou = np.arange(20, 121.0)
x = np.array([30.0, 50, 90, 110])
y = np.array([nuit(a) for a in x])
while True:
    w = np.linalg.solve(9 * rho(x, x) + 1e-5 * np.eye(len(x)), 9 * rho(x, ou))
    m1, u1 = 94 + (y - 94) @ w, np.sqrt(np.maximum(9 - np.sum(w * 9 * rho(x, ou), axis=0), 1e-12))
    z = (y.min() - m1) / u1
    gain = u1 * (z * ndtr(z) + np.exp(-z**2 / 2) / np.sqrt(2 * np.pi))
    j = gain.argmax()
    print(f"{len(x)}   {y.min():.2f} dB   -> {ou[j]:.0f} cm   gain {gain[j]:.3f} dB")
    if gain[j] < 0.05: break
    x, y = np.append(x, ou[j]), np.append(y, nuit(ou[j]))
