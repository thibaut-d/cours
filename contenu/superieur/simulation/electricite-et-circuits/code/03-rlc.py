from math import exp, pi, sqrt

def bilan(nom, inertie, frein, rappel):
    w0 = sqrt(rappel / inertie)
    zeta = frein / (2 * sqrt(inertie * rappel))
    tour = 2 * pi / (w0 * sqrt(1 - zeta**2))
    reste = exp(-frein * tour / (2 * inertie))
    print(f"{nom:8} w0 = {w0:6.1f} rad/s   zeta = {zeta:.2f}   "
          f"{1000 * tour:5.1f} ms   {reste:.0%}")

bilan("m, c, k", 1, 2, 100)          # kg, kg/s, N/m
bilan("L, R, C", 1, 2, 1 / 0.01)     # H, Ω, 1/F
bilan("L, R, C", 0.01, 2, 1 / 0.0001)
