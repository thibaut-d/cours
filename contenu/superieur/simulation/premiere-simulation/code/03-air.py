from math import cos, sin, radians, hypot, pi

g, m, rho, cd = 9.81, 0.43, 1.2, 0.25
k = rho * cd * pi * 0.11**2 / (2 * m)

def portee(dt):
    x, y = 0.0, 0.0
    vx = 25 * cos(radians(40))
    vy = 25 * sin(radians(40))
    while True:
        x1, y1 = x + vx * dt, y + vy * dt
        if y1 < 0:
            return x + (x1 - x) * y / (y - y1)
        x, y = x1, y1
        v = hypot(vx, vy)
        vx, vy = vx - k * v * vx * dt, vy - (g + k * v * vy) * dt

for dt in [0.02, 0.01, 0.005, 0.0025]:
    print(f"{dt:6} s {portee(dt):6.2f} m")
