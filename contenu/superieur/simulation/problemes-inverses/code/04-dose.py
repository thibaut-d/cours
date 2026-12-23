import numpy as np

y = np.array([11, -12, -6, -5, 1, 8, 0, 11, -5, -8, 7, 18, 40, 84, 140, 191, 248, 305, 379, 394,
    381, 388, 355, 357, 356, 324, 334, 295, 311, 273, 264, 241, 241, 211, 235, 234, 278, 329, 388,
    452, 509, 580, 649, 740, 776, 846, 904, 949]) / 100  # °C
t = np.arange(1, 49) / 2
u = np.maximum([t[:, None] - t + 0.5, t[:, None] - t], 0)
montee = 25 * (1 - (10 * np.exp(-u / 10) - np.exp(-u)) / 9)
A = montee[0] - montee[1]

def ecart(beta):
    x = np.linalg.lstsq(np.vstack([A, beta * np.eye(48)]), np.append(y, np.zeros(48)))[0]
    return np.sqrt(np.mean((y - A @ x)**2)), np.linalg.norm(x)

for beta in (0.1, 0.2, 0.4, 0.8, 1.6, 3.2):
    print(f"{beta:.1f}   {ecart(beta)[0]:.3f} °C   {ecart(beta)[1]:.2f} kW")
bas, haut = 0.1, 3.2  # on coupe l'intervalle en deux
while haut - bas > 0.001:
    milieu = (bas + haut) / 2
    bas, haut = (milieu, haut) if ecart(milieu)[0] < 0.1 else (bas, milieu)
print(f"{bas:.2f} °C/kW")
