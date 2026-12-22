from math import exp

def T(t):
    return 5 + 15 * exp(-t / 10)

h = 0.001
for t in [0, 5, 10, 20, 40]:
    gauche = (T(t + h) - T(t)) / h
    droite = -0.1 * T(t) + 0.5
    print(f"{t:2} h : {T(t):5.2f} °C   {gauche:6.3f} | {droite:6.3f}")
