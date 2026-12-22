from math import cos, sin, radians, hypot, pi

g, m = 9.81, 0.43

def vol(dt, cd, div):
    k = 1.2 * cd * pi * 0.11**2 / 2
    x, y, w = 0.0, 0.0, 0.0
    vx, vy = 25 * cos(radians(40)), 25 * sin(radians(40))
    while y >= 0:
        v = hypot(vx, vy)
        fx, fy = -k * v * vx, -k * v * vy
        w = w + (fx * vx + fy * vy) * dt
        x, y = x + vx * dt, y + vy * dt
        vx, vy = vx + fx / div * dt, vy + (fy / div - g) * dt
    return x, m * hypot(vx, vy)**2 / 2 + m * g * y - m * 25**2 / 2, w

for dt, cd, div in [(0.01, 0.25, m), (0.001, 0.25, m), (0.001, 0.25, 1), (0.001, 0.5, m)]:
    x, de, w = vol(dt, cd, div)
    print(f"{x:5.1f} m {de:6.1f} J {w:6.1f} J {de - w:+6.2f} J")
