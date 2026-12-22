from math import atan, atan2, cos, degrees, hypot

for x, y in [(3, 4), (-3, 4), (-3, -4), (3, -4)]:
    a = degrees(atan(y / x))
    b = degrees(atan2(y, x))
    print(f"({x:2}, {y:2}) {a:6.1f}° {b:7.1f}°")

A = hypot(-3, 4)
phi = atan2(4, -3)
print(f"A = {A:.1f} cm, phi = {phi:.3f} rad")
for t in [0, 0.15708, 0.3]:
    print(f"{t:.3f} s {A * cos(10 * t + phi):5.1f} cm")
