from cmath import phase
from math import cos, pi

Z = 4 + 3j
A, phi = abs(Z), phase(Z)
print(f"A = {A:.1f} mm, phi = {phi:.3f} rad")
for t in [0, 0.1, 0.2, 0.3]:
    somme = 4 * cos(10 * t) + 3 * cos(10 * t + pi / 2)
    seule = A * cos(10 * t + phi)
    print(f"{t:.1f} s {somme:6.2f} {seule:6.2f} mm")
