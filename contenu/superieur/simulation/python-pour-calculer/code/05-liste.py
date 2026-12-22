from math import cos, sin, radians

dt = 0.4
vx = 25 * cos(radians(40))
vy = 25 * sin(radians(40))
xs = [0.0]
ys = [0.0]

while ys[-1] >= 0:
    xs.append(xs[-1] + vx * dt)
    ys.append(ys[-1] + vy * dt)
    vy = vy - 9.81 * dt

print(len(ys))
print(f"{max(ys):.2f} m")
print(f"{xs[-1]:.2f} m {ys[-1]:.2f} m")
