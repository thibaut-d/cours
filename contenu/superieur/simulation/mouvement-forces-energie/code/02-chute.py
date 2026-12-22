from math import pi, sqrt

g, rho, S = 9.81, 1.2, pi * 0.11**2

def limite(m, cd):
    return sqrt(2 * m * g / (rho * cd * S))

def chute(m, cd, dt=0.001):
    v, t = 0.0, 0.0
    while v < 0.95 * limite(m, cd):
        v = v + (g - rho * cd * S * v * v / (2 * m)) * dt
        t = t + dt
    return t

for m, cd in [(0.43, 0.25), (1.72, 0.25), (0.43, 1.0)]:
    print(f"{m} kg {cd:.2f} {limite(m, cd):5.1f} m/s {chute(m, cd):5.1f} s")
