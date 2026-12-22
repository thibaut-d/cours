from math import cos, sin, radians

g = 9.81
a = radians(40)
exact = 25**2 * sin(2 * a) / g

def portee(dt):
    x, y = 0.0, 0.0
    vx, vy = 25 * cos(a), 25 * sin(a)
    while True:
        x1, y1 = x + vx * dt, y + vy * dt
        if y1 < 0:
            return x + (x1 - x) * y / (y - y1)
        x, y, vy = x1, y1, vy - g * dt

for dt in [0.4, 0.2, 0.1, 0.05]:
    p = portee(dt)
    print(f"{dt:4} s {p:6.2f} m {p - exact:+5.2f} m")
