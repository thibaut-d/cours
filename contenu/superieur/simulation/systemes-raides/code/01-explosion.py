import numpy as np

# u : écarts avec le dehors (air, murs), en °C ; temps en heures
C1, C2 = 0.10e6, 1.34e6  # J/K
A = 3600 * np.array([[-240 / C1, 200 / C1],
                     [200 / C2, -200 / C2]])
lam = np.sort(np.linalg.eigvals(A))
print("valeurs propres :", *(f"{x:.4f}" for x in lam), "par heure")
print(f"limite : {2 / abs(lam[0]) * 60:.1f} min")

for minutes in (6, 12, 15):
    h = minutes / 60
    u = np.array([15.0, 15.0])
    air = []
    for i in range(round(10 / h)):
        u = u + h * (A @ u)
        air.append(5 + u[0])
    print(f"{minutes} min :", *(f"{x:.1f}" for x in air[:4]), "... 10 h :", f"{air[-1]:.0f} °C")
