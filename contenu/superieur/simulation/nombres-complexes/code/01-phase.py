from cmath import phase
from math import atan, degrees

for z in [3 + 4j, -3 + 4j, 3 - 4j]:
    faux = degrees(atan(z.imag / z.real))
    vrai = degrees(phase(z))
    print(f"{z}: |z| = {abs(z)}, atan {faux:.1f}°, phase {vrai:.1f}°")
