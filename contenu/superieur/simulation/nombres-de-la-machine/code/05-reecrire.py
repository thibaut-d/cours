from math import cos, sin

for x in [1e-2, 1e-6, 1e-7, 1e-8]:
    direct = 1 - cos(x)
    reecrit = 2 * sin(x / 2)**2
    print(f"{x:.0e} {direct:.6e} {reecrit:.6e}")
