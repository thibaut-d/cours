from math import cos, pi

A = 5
w = 10
T = 2 * pi / w
print(f"T = {T:.3f} s, f = {1 / T:.2f} Hz")

for k in range(9):
    t = k * T / 6
    x = A * cos(w * t)
    print(f"{t:.3f} s {x:5.1f} cm")
