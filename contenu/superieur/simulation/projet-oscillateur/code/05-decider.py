import numpy as np

m, k, U, tr = 100, 1e6, 0.02, 2 * np.pi / 60

def sol(c):  # plus grande force au sol, 1 500 à 3 000 tr/min, en N
    w = np.arange(1500, 3001) * tr
    return max(U * w**2 * abs((k + 1j * c * w) / (k - m * w**2 + 1j * c * w)))

def demarrage(c, duree=2, h=0.0005):  # plus grand écart, 0 à 3 000 tr/min, en mm
    al, u, haut = 3000 * tr / duree, np.zeros(2), 0
    def f(t, u):
        F = U * ((al * t)**2 * np.cos(al * t**2 / 2) + al * np.sin(al * t**2 / 2))
        return np.array([u[1], (F - c * u[1] - k * u[0]) / m])
    for t in h * np.arange(round(duree / h)):
        a, b = f(t, u), f(t + h / 2, u + h / 2 * f(t, u))
        d = f(t + h / 2, u + h / 2 * b)
        u = u + h / 6 * (a + 2 * b + 2 * d + f(t + h, u + h * d))
        haut = max(haut, abs(u[0]))
    return 1000 * haut

for nom, ajout in zip("0ABCD", (0, 1000, 3000, 5000, 10000)):
    bas, fort = 1691 + 0.9 * ajout, 1751 + 1.1 * ajout
    x, F = demarrage(bas), sol(fort)
    print(f"{nom}  {bas:5.0f} {fort:6.0f} kg/s   {x:.2f} mm   {F:3.0f} N  ", x <= 0.6, F <= 500)
