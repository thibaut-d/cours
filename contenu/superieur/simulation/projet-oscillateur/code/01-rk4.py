import numpy as np

m, k, c, U = 100, 1e6, 2000, 0.02  # kg, N/m, kg/s, kg·m
w = 1500 * 2 * np.pi / 60  # rad/s

def f(t, u):
    return np.array([u[1], (U * w**2 * np.cos(w * t) - c * u[1] - k * u[0]) / m])

Z = U * w**2 / (k - m * w**2 + 1j * c * w)
s = -c / (2 * m) + 1j * np.sqrt(k / m - (c / (2 * m))**2)
W = -Z.real + 1j * ((1j * w * Z).real - s.real * Z.real) / s.imag
exact = 1000 * (Z * np.exp(0.1j * w) + W * np.exp(0.1 * s)).real
print(f"{exact:.6f} mm")
for n in (25, 50, 100, 200):
    u, h = np.zeros(2), 0.1 / n
    for i in range(n):
        a = f(i * h, u)
        b = f((i + 0.5) * h, u + h / 2 * a)
        d = f((i + 0.5) * h, u + h / 2 * b)
        u = u + h / 6 * (a + 2 * b + 2 * d + f((i + 1) * h, u + h * d))
    print(f"{1000 * h:.1f} ms   {1000 * u[0]:.6f} mm   {1e6 * abs(u[0] - exact / 1000):8.4f} µm")
