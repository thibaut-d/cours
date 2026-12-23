import numpy as np

w2 = 100.0  # k / m, en 1/s²

def euler(x, v, h):
    return x + h * v, v - h * w2 * x

def implicite(x, v, h):
    d = 1 + w2 * h**2
    return (x + h * v) / d, (v - h * w2 * x) / d

def symplectique(x, v, h):
    v = v - h * w2 * x
    return x + h * v, v

for pas in (euler, implicite, symplectique):
    for h in (0.01, 0.05):
        M = np.array([pas(1, 0, h), pas(0, 1, h)]).T
        print(f"{pas.__name__:12s} h = {h} s : {np.linalg.det(M):.4f}")
