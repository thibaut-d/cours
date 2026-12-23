import numpy as np

def avance(q, u, T, h=0.01):  # RK4 ; v' = -100 x - q v^3
    f = lambda u: np.array([u[1], -100 * u[0] - q * u[1] ** 3])
    for i in range(round(T / h)):
        p1 = f(u)
        p2 = f(u + h / 2 * p1)
        p3 = f(u + h / 2 * p2)
        p4 = f(u + h * p3)
        u = u + h / 6 * (p1 + 2 * p2 + 2 * p3 + p4)
    return u

for q in (0.001, 0, -0.001):
    J = np.array([[0, 1], [-100, 0]])  # a l'equilibre, 3 q v^2 = 0
    im = max(np.linalg.eigvals(J).imag)
    r = [np.hypot(x, v / 10) for x, v in (avance(q, np.array([1.0, 0]), T) for T in (5, 10))]
    print(f"q = {q:6.3f} : +/- {im:.0f}i ; {r[0]:.2f} cm, {r[1]:.2f} cm")
