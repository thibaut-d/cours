from math import cos, sin, radians

g = 9.81
dt = 0.4
t, x, y = 0.0, 0.0, 0.0
vx = 25 * cos(radians(40))
vy = 25 * sin(radians(40))

while y >= 0:
    x = x + vx * dt
    y = y + vy * dt
    vy = vy - g * dt
    t = t + dt
    print(f"{t:.1f} s {x:6.2f} m {y:6.2f} m")
