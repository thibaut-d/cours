from math import sin, radians, pi

for deg in [30, 90, 180, 360]:
    print(f"{deg:3}° = {radians(deg):.4f} rad")

print(f"{radians(90):.4f} = {pi / 2:.4f}")
print(f"{sin(radians(90)):.3f}")
print(f"{sin(90):.3f}")
