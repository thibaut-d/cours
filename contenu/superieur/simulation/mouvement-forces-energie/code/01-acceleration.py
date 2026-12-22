from math import hypot, pi

g, m = 9.81, 0.43
k = 1.2 * 0.25 * pi * 0.11**2 / 2

def acceleration(vx, vy):
    v = hypot(vx, vy)
    fx = -k * v * vx
    fy = -k * v * vy - m * g
    return fx / m, fy / m

for vx, vy in [(19.15, 16.07), (13.82, 0), (10.38, -12.80)]:
    ax, ay = acceleration(vx, vy)
    print(f"({vx:.2f}, {vy:6.2f}) m/s -> ({ax:.1f}, {ay:.1f}) m/s²")
