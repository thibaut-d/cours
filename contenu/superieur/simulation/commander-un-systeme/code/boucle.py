import numpy as np
from scipy.linalg import expm
TS = 1 / 12  # heures entre deux lectures
def piece(n):
    A = [[-0.1]] if n == 1 else [[-8.64, 7.2], [0.72 / 1.34, -0.72 / 1.34]]
    B = [[1 / 400, 0.1]] if n == 1 else [[0.036, 1.44], [0, 0]]
    E = expm(TS * np.vstack([np.hstack([A, B]), np.zeros((2, n + 2))]))
    return E[:n, :n], E[:n, [n]], E[:n, [n + 1]]

def boucle(n, dehors, loi, bruit=np.zeros((9999, 1)), retard=3, depart=0.0):
    (F, b, g), air, u = piece(n), [], [600.0] * retard
    x = np.full((n, bruit.shape[1]), depart)
    for k, d in enumerate(dehors):
        air.append(x[0])
        u.append(np.clip(loi(-x[0] - bruit[k]), 0, 1200))
        x = F @ x + b * (u[k] - 600) + g * (d - 5)
    return np.array(air)
if __name__ == "__main__":
    for kp in (0, 160, 400, 800):
        print(f"Kp {kp:3d} W/°C : {20 + boucle(1, [-5] * 1440, lambda e: 600 + kp * e)[-1, 0]:.2f} °C")
