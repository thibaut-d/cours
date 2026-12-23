from math import cos, log2, pi, sin

C, G, w = 1.44e6, 40.0, 2 * pi / 12

def s(t):
    return 15 + 5 * cos(w * t)

def q(t):
    return C * (-5 * w * sin(w * t)) / 3600 + G * (s(t) - 5)

def erreur(dt, G_code, tours_en_moins):
    T = s(0)
    for n in range(round(10 / dt) - tours_en_moins):
        T += dt * 3600 * (q(n * dt) - G_code * (T - 5)) / C
    return abs(T - s(10))

for faute in [(40, 0), (4, 0), (40, 1)]:
    e = [erreur(dt, *faute) for dt in (1, 0.5, 0.25, 0.125)]
    p = [log2(a / b) for a, b in zip(e, e[1:])]
    print(faute, *[f"{v:.3f}" for v in e], "|", *[f"{v:.2f}" for v in p])
