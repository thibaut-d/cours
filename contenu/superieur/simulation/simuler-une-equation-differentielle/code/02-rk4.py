import numpy as np

def f(t, u):
    v = np.hypot(u[2], u[3])
    return np.array([u[2], u[3], -0.01326 * v * u[2], -9.81 - 0.01326 * v * u[3]])

def rk4(f, u, T, n):
    h = T / n
    for i in range(n):
        t = i * h
        a = f(t, u)
        b = f(t + h / 2, u + h / 2 * a)
        c = f(t + h / 2, u + h / 2 * b)
        d = f(t + h, u + h * c)
        u = u + h / 6 * (a + 2 * b + 2 * c + d)
    return u

u0 = np.array([0, 0, 19.151, 16.070])
p = [rk4(f, u0, 1.6, n)[:2] for n in (4, 8, 16, 32)]
e = [np.hypot(*(q - r)) * 1000 for q, r in zip(p, p[1:])]
print("mm :", *(f"{x:.5f}" for x in e))
print("ordre :", *(f"{np.log2(x / y):.2f}" for x, y in zip(e, e[1:])))
