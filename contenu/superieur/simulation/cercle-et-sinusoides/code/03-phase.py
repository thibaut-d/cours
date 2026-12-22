from math import cos, pi

def x(t, phi):
    return 5 * cos(10 * t + phi)

for phi in [pi / 3, -pi / 3]:
    best = -0.3
    for k in range(-3000, 3001):
        t = k / 10000
        if x(t, phi) > x(best, phi):
            best = t
    print(f"{phi:+.3f} rad: {best:+.3f} s {-phi / 10:+.3f} s")
