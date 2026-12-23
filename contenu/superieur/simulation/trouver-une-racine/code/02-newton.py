from math import asin, cos, degrees, pi, radians, sin

V, d = 25**2 / 9.81, 35
racine = degrees(asin(d / V)) / 2

def f(angle):
    return V * sin(radians(2 * angle)) - d

def fp(angle):
    return 2 * V * cos(radians(2 * angle)) * pi / 180

x = 30
for n in range(1, 5):
    x = x - f(x) / fp(x)
    print(f"{n} : {x:9.5f} {abs(x - racine):.1e}")
