from math import cos, sin

a = 1
for h in [0.4, 0.2, 0.1, 0.05]:
    avant = (sin(a + h) - sin(a)) / h
    centree = (sin(a + h) - sin(a - h)) / (2 * h)
    E1 = abs(avant - cos(a))
    E2 = abs(centree - cos(a))
    print(f"{h:4}   {E1:.5f}   {E2:.6f}")
