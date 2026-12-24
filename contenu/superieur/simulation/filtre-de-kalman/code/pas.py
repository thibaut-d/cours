import numpy as np
from scipy.linalg import expm


def discret(h, echange=200, q_air=1.2, q_mur=0.15):
    a, m = 3600 / 0.10e6, 3600 / 1.34e6  # °C par heure, pour 1 W
    A = np.array([[-a * (40 + echange), a * echange], [m * echange, -m * echange]])
    Qc = np.diag([q_air**2, q_mur**2])
    E = expm(h * np.block([[-A, Qc], [0 * A, A.T]]))
    F = E[2:, 2:].T
    b = np.linalg.solve(A, F - np.eye(2)) @ [a, 0]
    return F, b, F @ E[:2, 2:]


if __name__ == "__main__":
    for h in (1 / 6, 1):
        F, b, Q = discret(h)
        print(f"h = {60 * h:.0f} min")
        print("F", *(f"{v:.3f}" for v in F.ravel()))
        print("Q", *(f"{v:.4f}" for v in Q.ravel()))
        print(f"sqrt: {Q[0, 0] ** 0.5:.2f} {Q[1, 1] ** 0.5:.2f} °C")
