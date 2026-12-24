import numpy as np

def avance(a, x0, T, h=0.01, q=0.001):  # RK4 ; v' = -100 x + a v - q v^3
    f = lambda u: np.array([u[1], -100 * u[0] + a * u[1] - q * u[1] ** 3])
    u = np.array([x0, 0.0])
    for i in range(round(T / h)):
        p1 = f(u)
        p2 = f(u + h / 2 * p1)
        p3 = f(u + h / 2 * p2)
        p4 = f(u + h * p3)
        u = u + h / 6 * (p1 + 2 * p2 + 2 * p3 + p4)
    return np.hypot(u[0], u[1] / 10)  # taille du mouvement, cm

for a in (-0.3, 0.3):
    for x0 in (0.1, 4.0):
        t = [avance(a, x0, T) for T in (10, 20, 60)]
        print(f"a = {a:4.1f}, {x0} cm : {t[0]:.1f} ; {t[1]:.1f} ; {t[2]:.1f} cm")
