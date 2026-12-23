import numpy as np

def euler(f, u, h):
    return u + h * f(u)

def rk4(f, u, h):
    p1 = f(u)
    p2 = f(u + h / 2 * p1)
    p3 = f(u + h / 2 * p2)
    return u + h / 6 * (p1 + 2 * p2 + 2 * p3 + f(u + h * p3))

for methode in (euler, rk4):
    for c, h in ((0, 0.01), (2, 0.01), (2, 0.03)):
        S = np.array([[0, 1], [-100, -c]])
        u = np.array([1.0, 0])  # 1 cm, sans vitesse
        for i in range(round(3 / h)):
            u = methode(lambda u: S @ u, u, h)
        print(f"{methode.__name__:5s} c = {c}, h = {h} s : {np.hypot(u[0], u[1] / 10):.3f} cm")
