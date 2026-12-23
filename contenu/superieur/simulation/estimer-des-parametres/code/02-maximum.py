import numpy as np
from scipy.optimize import minimize_scalar

t = np.arange(6)  # heures
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])  # °C
residus = lambda tau, y: y - 5 - 15 * np.exp(-t / tau)

normal = lambda tau, y: np.sum((residus(tau, y) / 0.2)**2 / 2)  # -ln L + constante
carres = lambda tau, y: np.sum(residus(tau, y)**2)
laplace = lambda tau, y: np.sum(abs(residus(tau, y)))

faute = y + [0, 0, 0, 0, 0, 3]  # 17.2 au lieu de 14.2
for releves in (y, faute):
    for critere in (normal, carres, laplace):
        z = minimize_scalar(critere, bounds=(2, 40), args=(releves,), method="bounded")
        print(f"{z.x:8.2f} h", end="")
    print()
