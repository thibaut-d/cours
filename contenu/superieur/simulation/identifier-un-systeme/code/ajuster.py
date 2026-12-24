import numpy as np
from essai import piece, simuler, suite

def tableau(y, u, n):
    return np.column_stack([np.r_[np.zeros(i), x[:-i]] for x in (y, u) for i in range(1, n + 1)])

def ajuster(y, u, n):
    return np.linalg.lstsq(tableau(y, u, n), y, rcond=None)[0]

if __name__ == "__main__":
    u = suite()
    y = simuler(piece(), u)
    for n in (1, 2):
        th = ajuster(y, u, n)
        r = y - tableau(y, u, n) @ th
        print(f"n = {n}  θ =", th.round(4), f" r = {np.sqrt(np.mean(r**2)):.4f} °C")
