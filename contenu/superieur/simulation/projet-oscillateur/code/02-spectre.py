import numpy as np

m, k, c, U, h = 100, 1e6, 2000, 0.02, 0.001

def rk4(u, force, n):
    f = lambda t, u: np.array([u[1], (force(t) - c * u[1] - k * u[0]) / m])
    x = np.zeros(n)
    for i in range(n):
        x[i], t = u[0], i * h
        a = f(t, u)
        b = f(t + h / 2, u + h / 2 * a)
        d = f(t + h / 2, u + h / 2 * b)
        u = u + h / 6 * (a + 2 * b + 2 * d + f(t + h, u + h * d))
    return x

H = h * np.fft.rfft(rk4(np.array([0, 1 / m]), lambda t: 0, 2000))
for tours in (960, 1500, 3000):
    w = tours * 2 * np.pi / 60
    formule = U * w**2 / abs(k - m * w**2 + 1j * c * w)
    x = rk4(np.zeros(2), lambda t: U * w**2 * np.cos(w * t), 2000)
    direct = 2 / 1000 * abs(np.fft.rfft(x[1000:])[tours // 60])
    choc = U * w**2 * abs(H[tours // 30])
    print(tours, *(f"  {1000 * v:.4f} mm" for v in (formule, direct, choc)))
