import numpy as np

lam, rho_c, L = 1.6, 2.0e6, 0.20
alpha = lam / rho_c

def exacte(x, t):
    onde = np.sin(np.pi * x / L) * np.exp(-alpha * (np.pi / L)**2 * t)
    return 20 - 75 * x + 5 * onde

for n in [5, 10, 20]:
    dx = L / n
    x = (np.arange(n) + 0.5) * dx          # milieu des tranches
    dt = 0.4 * dx**2 / alpha
    T = exacte(x, 0)
    for _ in range(round(7200 / dt)):
        T_g = np.append(2 * 20 - T[0], T)  # faces tenues à 20 et 5 °C
        T_d = np.append(T, 2 * 5 - T[-1])
        j = lam * (T_g - T_d) / dx
        T = T + dt * (j[:-1] - j[1:]) / (rho_c * dx)
    ecart = np.abs(T - exacte(x, 7200)).max()
    print(f"{n:2} x {100 * dx:.0f} cm, {dt:3.0f} s : {ecart:.4f} °C")
