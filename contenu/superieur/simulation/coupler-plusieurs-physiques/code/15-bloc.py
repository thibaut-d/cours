import numpy as np

A, P = 12e-6 * 200, 300
T, H = 20.0, 0.2  # degres C, mm
for tour in range(1, 9):
    G = 1.5 * (H / 0.2) ** 3
    pente = 3 * G / H  # G change avec H
    F = [G * (T - 20) - P, H - 0.2 - A * (T - 20)]
    J = [[G, pente * (T - 20)], [-A, 1]]
    dT, dH = np.linalg.solve(J, np.negative(F))
    T, H = T + dT, H + dH
    print(f"{tour}{T:9.3f} °C{H:8.4f} mm")
