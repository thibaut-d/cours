from scipy.linalg import solve_discrete_are

a, b, R = 0.9, 2.5, 6.25  # par heure, °C par kW, points par kW²
P = 1.0                   # à la fin, seul l’écart compte
for n in range(1, 6):     # n heures avant la fin
    K = a * b * P / (R + b * b * P)
    P = 1 + a * a * P * R / (R + b * b * P)
    print(f"{n} h : K {K:.4f} kW/°C, P {P:.4f}")

P = solve_discrete_are([[a]], [[b]], [[1]], [[R]])[0, 0]
print(f"SciPy : P {P:.4f}")
