import numpy as np
from avis import attendu, avancer, ecart
from tournee import DEPART, SA, SB, SD, SG, VOIE, deg, tournee

SR, R = 0.015, np.diag([SD**2, SA**2])  # écart type de la distance roulée, m par seconde
P0 = np.diag([0.2, 0.2, 5 * deg, SB]) ** 2
PORTE, VEILLE = 13.8, 8 * deg


def ekf(roues, gyro, Z, vus, porte=PORTE, veille=VEILLE, sr=SR):
    x, P, suite = np.r_[DEPART, 0], P0, []  # x, y, cap, biais du gyroscope
    for r, g, z, vu in zip(roues, gyro, Z, vus):
        s, tour = r.mean(), g - x[3]
        glisse = abs((r[1] - r[0]) / VOIE - tour) > veille
        co, si = np.cos(x[2] + tour / 2), np.sin(x[2] + tour / 2)
        F = np.eye(4)
        F[:3, 2:] = [[-s * si, s * si / 2], [s * co, -s * co / 2], [1, -1]]
        G = np.array([[co, -s * si / 2], [si, s * co / 2], [0, 1], [0, 0]])
        x = np.r_[avancer(x[:3], s, tour), x[3]]
        Q = G @ np.diag([0.3 if glisse else sr, SG]) ** 2 @ G.T
        Q[3, 3] = (0.02 * deg) ** 2
        P = F @ P @ F.T + Q
        h, H = attendu(x)
        H, nu = np.concatenate([H, np.zeros((4, 2, 1))], 2), ecart(z, h)
        khi2 = np.array(
            [n @ np.linalg.solve(A @ P @ A.T + R, n) for n, A in zip(nu, H)])
        ok = vu & (khi2 < porte)
        H, nu = H[ok].reshape(-1, 4), nu[ok].ravel()
        RR = np.kron(np.eye(ok.sum()), R)
        S = H @ P @ H.T + RR
        K = np.linalg.solve(S, H @ P).T
        x, J = x + K @ nu, np.eye(4) - K @ H
        P = J @ P @ J.T + K @ RR @ K.T
        suite.append((x, P, nu @ np.linalg.solve(S, nu), len(nu), ok, glisse))
    return [np.array(q) for q in zip(*suite)]


if __name__ == "__main__":
    X, *releves = tournee()
    x, P, _, _, ok, glisse = ekf(*releves)
    for k in (0, 9, 17, 24, 59):
        m = 1.96 * np.sqrt(np.diag(P[k]))
        print(f"{k + 1:2d} s  x {x[k, 0]:5.2f} ± {m[0]:.2f}  y {x[k, 1]:5.2f} ± {m[1]:.2f} m",
              f" biais {x[k, 3] / deg:z5.2f} ± {m[3] / deg:.2f} °/s")
    refus = (releves[3] & ~ok)[:, 2].sum()
    print("glisse", *np.flatnonzero(glisse) + 1, f"s   balise 3 refusée {refus} fois sur 45")
