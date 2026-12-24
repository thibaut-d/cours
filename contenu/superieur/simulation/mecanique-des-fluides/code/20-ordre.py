import numpy as np

R, nu, T = np.roll, 0.05, 0.5

def erreur(N, n):
    h, dt, i = 2 * np.pi / N, T / n, np.arange(N)
    c = 2 * np.cos(i * h)
    poids = c[:, None] + c - 4
    poids[0, 0] = 1
    x, y, m = i[:, None] * h, i * h, h / 2
    a = lambda t: 1 + np.sin(x-t) * np.cos(y+m-t) * np.exp(-2*nu*t)
    b = lambda t: 1 - np.cos(x+m-t) * np.sin(y-t) * np.exp(-2*nu*t)
    lap = lambda f: sum(R(f, s, k) - f for s in (1, -1) for k in (0, 1))
    u, v = a(0), b(0)
    for _ in range(n):
        c, d = (u + R(u, -1, 0))**2 / 4, (v + R(v, -1, 1))**2 / 4
        k = (u + R(u, 1, 1)) * (v + R(v, 1, 0)) / 4
        du = nu * lap(u) / h - c + R(c, 1, 0) - R(k, -1, 1) + k
        dv = nu * lap(v) / h - d + R(d, 1, 1) - R(k, -1, 0) + k
        u, v = u + dt / h * du, v + dt / h * dv
        s = R(u, -1, 0) - u + R(v, -1, 1) - v
        q = np.fft.ifft2(np.fft.fft2(s) / poids).real
        u, v = u - q + R(q, 1, 0), v - q + R(q, 1, 1)
    return abs(u - a(T)).max()

for N, n in (16, 16), (32, 64), (64, 256):
    print(N, n, f"{erreur(N, n):.4f}")
for n in 10, 20, 40:
    print(32, n, f"{erreur(32, n):.4f}")
