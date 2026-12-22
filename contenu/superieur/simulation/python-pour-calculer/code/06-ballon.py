from math import cos, sin, radians

def portee_pas(dt):
    xs, ys = [0.0], [0.0]
    vx = 25 * cos(radians(40))
    vy = 25 * sin(radians(40))
    while ys[-1] >= 0:
        xs.append(xs[-1] + vx * dt)
        ys.append(ys[-1] + vy * dt)
        vy = vy - 9.81 * dt
    part = ys[-2] / (ys[-2] - ys[-1])
    impact = xs[-2] + part * (xs[-1] - xs[-2])
    return impact, len(xs) - 1

for dt in [0.4, 0.1, 0.01, 0.003]:
    impact, n = portee_pas(dt)
    print(f"{dt:5} s {n:5} {impact:6.2f} m")
