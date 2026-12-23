import numpy as np
from reseau import logement

def simuler(G, b, C, Td, voulu, Q, h, airs=(0, 3, 6)):
    E = np.eye(len(C))[:, airs]
    M = np.linalg.inv(np.eye(len(C)) * C / h + G)
    R = M @ E  # effet d'un watt mis dans chaque pièce
    K = np.linalg.inv(R[..., airs, :])
    T, Ts, Ps = 18 + 0 * b, [], []
    for d, v, q in zip(Td, voulu, Q):
        libre = M @ (C / h * T + b * d + E @ q)  # sans chauffage
        P = np.clip(K @ (v - libre[..., airs, :]), 0, 3000)
        T = libre + R @ P
        Ts.append(T)
        Ps.append(P)
    return np.array(Ts), np.array(Ps)

if __name__ == "__main__":
    G, b, C = logement()
    voulu, Q = np.array([[20], [17], [20]]), np.full((3, 1), 200)
    T, P = simuler(G, b, C, [0, 0, 0], [voulu] * 3, [Q] * 3, 3600)
    for k in (1, 2):
        stock = (C * (T[k] - T[k - 1])).sum() / 3600
        pertes = (b * T[k]).sum()  # il fait 0 °C dehors
        print(P[k][:, 0].round(), f"{P[k].sum() + 600:.1f} = {pertes:.1f} + {stock:.1f} W")
