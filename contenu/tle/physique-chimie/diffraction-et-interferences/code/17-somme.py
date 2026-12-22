from math import pi, sin

A = 1                       # amplitude de chaque onde
f = 2                       # fréquence, en Hz
instants = [i / 1000 for i in range(1000)]

for phi in [0, pi/4, pi/2, 3*pi/4, pi]:
    somme = []
    for t in instants:
        y1 = A * sin(2*pi*f*t)
        y2 = A * sin(2*pi*f*t + phi)
        somme.append(y1 + y2)
    print(f"phi = {phi:.2f} rad : maximum = {max(somme):.2f}")
