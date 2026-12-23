from math import exp
from scipy.integrate import quad

debut, fin = 5 + 10 / 60, 5 + 40 / 60  # 5 h 10, 5 h 40

def lisse(t):
    return 600 * exp(-t / 10)  # W

def bref(t):
    return 600.0 if debut <= t <= fin else 0.0  # W

for f, points in ((lisse, None), (bref, None), (bref, [debut, fin])):
    E, err = quad(f, 0, 10, points=points)
    print(f"{E:7.2f} Wh, err = {err:.2f} Wh")
