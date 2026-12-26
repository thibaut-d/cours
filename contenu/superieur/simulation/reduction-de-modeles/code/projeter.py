import numpy as np
from modes import V, mur
from mur import nuit

C, K0, s, ny = mur
dt, t = 600, np.arange(1, 289) / 6  # s ; heures

def preparer(V):
    return V.T @ (K0 @ V), V.T @ (s[:, None] * V), V.T @ s

def reduit(petites, h, dehors):  # k nombres par pas
    A0, A1, c = petites
    M = np.linalg.inv(np.eye(len(c)) / dt + A0 + h * A1)
    a = [0 * c]
    for e in dehors:
        a.append(M @ (a[-1] / dt + h * c * (e - 20)))
    return np.array(a).T

if __name__ == "__main__":
    dehors = 5 + 5 * np.cos(2 * np.pi * (t - 15) / 24)
    vrai = nuit(mur, 20, dehors)[-ny:]  # vent jamais photographié
    for k in 1, 3, 5, 7, 10:
        a = reduit(preparer(V[:, :k]), 20, dehors)
        print(f"{k:2d} {abs(V[-ny:, :k] @ a - vrai).max():6.3f}")
