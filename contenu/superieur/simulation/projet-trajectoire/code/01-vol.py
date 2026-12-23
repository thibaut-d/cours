import numpy as np

k = 1.2 * 0.25 * np.pi * 0.11**2 / (2 * 0.43)

def f(u):
    v = np.hypot(u[2], u[3])
    return np.array([u[2], u[3], -k * v * u[2], -9.81 - k * v * u[3]])

def pas(u, h):
    a = f(u)
    b = f(u + h / 2 * a)
    c = f(u + h / 2 * b)
    return u + h / 6 * (a + 2 * b + 2 * c + f(u + h * c))

angle = np.radians(20)
u = np.array([0, 0.11, 25 * np.cos(angle), 25 * np.sin(angle)])
for n in range(1, 11):
    u = pas(u, 0.1)
    print(f"{n / 10:.1f} s   {u[0]:6.3f} m   {u[1]:.3f} m")
