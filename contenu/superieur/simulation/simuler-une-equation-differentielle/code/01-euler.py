import numpy as np

k = 0.01326  # frein de l'air, par metre
def f(t, u):
    x, y, vx, vy = u
    v = np.hypot(vx, vy)
    return np.array([vx, vy, -k * v * vx, -9.81 - k * v * vy])

def euler(f, u, T, n):
    h = T / n
    for i in range(n):
        u = u + h * f(i * h, u)
    return u

u0 = np.array([0, 0, 19.151, 16.070])
vrai = np.array([25.103, 9.893])  # position a 1,6 s
for n in (4, 8, 16, 32):
    p = euler(f, u0, 1.6, n)[:2]
    print(f"h = {1.6 / n:4.2f} s : {p.round(2)} m, E = {np.hypot(*(p - vrai)):.2f} m")
