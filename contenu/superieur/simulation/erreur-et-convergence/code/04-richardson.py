from math import cos, sin

def D(h):
    return (sin(1 + h) - sin(1 - h)) / (2 * h)

for h in [0.4, 0.2, 0.1]:
    ecart = (D(h / 2) - D(h)) / 3
    DR = D(h / 2) + ecart
    E1 = abs(D(h / 2) - cos(1))
    E2 = abs(DR - cos(1))
    print(f"{h}   {E1:.2e}   {abs(ecart):.2e}   {E2:.1e}")
