import numpy as np
def pas(u, h, k):
    def f(u):
        v = np.hypot(u[2], u[3])
        return np.array([u[2], u[3], -k * v * u[2], -9.81 - k * v * u[3]])
    a = f(u)
    b = f(u + h / 2 * a)
    c = f(u + h / 2 * b)
    return u + h / 6 * (a + 2 * b + 2 * c + f(u + h * c))

for k in (0, 0.01326):
    for h in (0.2, 0.1, 0.05):
        u = np.array([0, 0.11, 25 * np.cos(np.pi / 9), 25 * np.sin(np.pi / 9)])
        while (w := pas(u, h, k))[0] < 20:
            u = w
        droite = u[1] + (w[1] - u[1]) * (20 - u[0]) / (w[0] - u[0])
        d = h / 2
        for i in range(30):
            d += (20 - pas(u, d, k)[0]) / u[2]
        print(f"{k:<7} {h:4.2f} s   {droite:.4f} m   {pas(u, d, k)[1]:.8f} m")
