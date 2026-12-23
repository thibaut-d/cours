from math import cos, sin

a = 1
for h in [1e-2, 1e-5, 1e-8, 1e-12]:
    D = (sin(a + h) - sin(a)) / h
    E = abs(D - cos(a))
    print(f"{h:.0e}   E < 1e-6 : {E < 1e-6}")
