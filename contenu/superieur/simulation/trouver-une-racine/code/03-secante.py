from math import cos, sin, radians, hypot
from scipy.optimize import brentq

def f(angle, k=0.01326, dt=0.01):
    x, y = 0.0, 0.0
    vx, vy = 25 * cos(radians(angle)), 25 * sin(radians(angle))
    while True:
        x1, y1 = x + vx * dt, y + vy * dt
        if y1 < 0:
            return x + (x1 - x) * y / (y - y1) - 35
        x, y, v = x1, y1, hypot(vx, vy)
        vx, vy = vx - k * v * vx * dt, vy - (9.81 + k * v * vy) * dt

a, b, fa, fb = 20, 30, f(20), f(30)
for n in range(1, 5):
    a, b, fa = b, b - fb * (b - a) / (fb - fa), fb
    fb = f(b)
    print(f"{n} : {b:.4f}")
print(f"brentq : {brentq(f, 20, 30, xtol=0.0001):.4f}")
