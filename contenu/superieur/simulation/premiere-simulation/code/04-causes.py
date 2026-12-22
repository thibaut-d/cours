from math import cos, sin, radians, hypot, pi

def portee(cd, vent, dt=0.001):
    k = 1.2 * cd * pi * 0.11**2 / (2 * 0.43)
    x, y = 0.0, 0.0
    vx = 25 * cos(radians(40))
    vy = 25 * sin(radians(40))
    while y >= 0:
        x, y = x + vx * dt, y + vy * dt
        v = hypot(vx - vent, vy)
        vx = vx - k * v * (vx - vent) * dt
        vy = vy - (9.81 + k * v * vy) * dt
    return x

for cd, vent in [(0.25, 0), (0.20, 0), (0.25, 2), (0.20, 0), (0.25, -2)]:
    print(f"{cd:.2f} {vent:+d} m/s {portee(cd, vent):5.1f} m")
