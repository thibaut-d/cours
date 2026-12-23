from math import cos, sin, radians, hypot

def portee(angle, k=0.01326, dt=0.01):
    x, y = 0.0, 0.0
    vx, vy = 25 * cos(radians(angle)), 25 * sin(radians(angle))
    while True:
        x1, y1 = x + vx * dt, y + vy * dt
        if y1 < 0:
            return x + (x1 - x) * y / (y - y1)
        x, y, v = x1, y1, hypot(vx, vy)
        vx, vy = vx - k * v * vx * dt, vy - (9.81 + k * v * vy) * dt

a, b, n = 10, 40, 0
while b - a > 0.01:
    m, n = (a + b) / 2, n + 1
    if portee(m) < 35:
        a = m
    else:
        b = m
print(f"{n} : {a:.3f} < angle < {b:.3f}")
