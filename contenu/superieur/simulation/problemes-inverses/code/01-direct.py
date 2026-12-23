import numpy as np

def h(u):  # °C lus, u heures après l'allumage de 1 kW
    u = np.maximum(u, 0)
    return 25 * (1 - (10 * np.exp(-u / 10) - np.exp(-u)) / 9)

t = np.arange(1, 49) / 2  # heures : fin de chaque demi-heure
u = t[:, None] - t
A = h(u + 0.5) - h(u)

x = np.zeros(48)  # kW, un nombre par demi-heure
x[12:18] = 0.6  # de 6 à 9 h
y = A @ x
print(A.shape)
for heure in (6, 7, 8, 9, 10, 11, 12, 18, 24):
    print(f"{heure:2} h   {y[2 * heure - 1]:.2f} °C")
