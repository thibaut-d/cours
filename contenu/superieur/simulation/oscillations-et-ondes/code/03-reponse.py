from cmath import phase
from math import degrees

m, c, k = 1, 2, 100
F0 = 1
print("rad/s     cm   phase")
for w in [0, 2, 5, 9.9, 10, 15, 20]:
    Z = F0 / (k - m * w**2 + 1j * c * w)
    print(f"{w:5.1f} {100 * abs(Z):6.2f} {degrees(phase(Z)):z6.1f}°")
