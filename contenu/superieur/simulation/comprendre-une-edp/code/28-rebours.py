import numpy as np

alpha, L, recul = 8e-7, 0.20, 600           # m²/s, m, s
i = np.arange(1, 20)                        # 19 capteurs, un par cm
x = i * L / 20
n = np.arange(1, 20)[:, None]
S = np.sin(n * np.pi * x / L)               # une ligne par ride
g = np.exp(-alpha * (n[:, 0] * np.pi / L)**2 * recul)

avant = 5 * np.sin(np.pi * x / L) + 2 * np.sin(3 * np.pi * x / L)
mesure = (2 / 20 * S @ avant * g) @ S       # dix minutes plus tard
arrondie = mesure.round(2)                  # thermomètre au centième
for N in [3, 8, 10, 12]:
    doses = 2 / 20 * S @ arrondie / g
    doses[N:] = 0                           # on garde N rides
    print(f"N = {N:2} : {abs(doses @ S - avant).max():8.2f} °C")
