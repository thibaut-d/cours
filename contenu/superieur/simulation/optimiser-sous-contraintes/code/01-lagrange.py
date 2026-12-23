import numpy as np

# Inconnues : x et y en kW, mu en centimes par °C
A = np.array([[70,   0,    -6.25],   # 70x  = 6.25 mu
              [0,    280,  -12.5],   # 280y = 12.5 mu
              [6.25, 12.5,  0]])     # T2 = 18
b = np.array([0, 0, 18 - 8.75])
x, y, mu = np.linalg.solve(A, b)

print(f"x = {x:.2f} kW, y = {y:.2f} kW")
print(f"mu = {mu:.3f} c/°C")
print(f"T1 = {12.5 + 12.5*x:.2f} °C, T2 = {8.75 + 6.25*x + 12.5*y:.2f} °C")
print(f"f = {35*x**2 + 140*y**2:.2f} c")
