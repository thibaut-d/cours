import numpy as np
from scipy.linalg import expm
from scipy.signal import lfilter

def piece(G=0.04, X=0.2, Ca=0.10, Cm=1.34, h=1/6):
    A = 3.6 * np.array([[-(G + X) / Ca, X / Ca, 1 / Ca], [X / Cm, -X / Cm, 0], [0, 0, 0]])
    (f00, f01, b0), (f10, f11, b1) = expm(h * A)[:2]
    return np.array([f00 + f11, f01 * f10 - f00 * f11, b0, f01 * b1 - f11 * b0])

def suite():
    r, s = [1] * 6, []
    for _ in range(63):
        s += [0.6 * r[5] - 0.3] * 4
        r = [r[5] ^ r[4]] + r[:5]
    return np.array(s)

def simuler(th, u):
    n = len(th) // 2
    return lfilter(np.r_[0, th[n:]], np.r_[1, -th[:n]], u)

if __name__ == "__main__":
    y = simuler(piece(), suite())
    print("a₁, a₂, b₁, b₂ =", piece().round(4))
    print(f"y : {y.min():.2f} / {y.max():.2f} °C")
