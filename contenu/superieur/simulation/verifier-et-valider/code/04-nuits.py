from math import hypot

def piece(dt, tau, dehors, depart):
    T = depart
    for n in range(round(10 / dt)):
        T += dt * (dehors - T) / tau
    return T

nuits = [(5.0, 20.0, 9.7), (3.0, 18.7, 9.0), (8.1, 21.0, 12.7),
         (5.5, 20.5, 10.9), (6.6, 19.6, 11.2)]
h = 0.125
for d, t0, mesure in nuits:
    S = piece(h, 10, d, t0)
    calcul = 1.25 * abs(S - piece(2 * h, 10, d, t0)) / 1.15
    donnees = hypot(piece(h, 10.2, d, t0) - S,
                    piece(h, 10, d + 0.1, t0) - S, piece(h, 10, d, t0 + 0.15) - S)
    marge = 2 * hypot(calcul, donnees, 0.15)
    E = S - mesure
    print(f"{mesure:4} {S:6.2f} {E:+.2f} {marge:.2f} {abs(E) <= marge} {abs(E) + marge:.2f}")
