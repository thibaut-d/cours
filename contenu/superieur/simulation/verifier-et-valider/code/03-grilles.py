from math import log2

def piece(dt):
    T = 20.0
    for n in range(round(10 / dt)):
        T += dt * (5 - T) / 10
    return T

for dt in [0.5, 0.25, 0.125]:
    a, b, c = piece(4 * dt), piece(2 * dt), piece(dt)
    p = log2((a - b) / (b - c))
    gci = 1.25 * abs(c - b) / (2 ** min(p, 1) - 1)
    print(f"{dt:5} h {a:.3f} {b:.3f} {c:.3f}  p = {p:.2f}  GCI = {gci:.3f}")
