from math import pi, sqrt

def chute(m, D, duree, n=1000):            # avec unités : kg, m, s
    k = 1.2 * 0.25 * pi * D**2 / 4 / (2 * m)
    a = lambda v: 9.81 - k * v**2
    v, dt = 0.0, duree / n
    for _ in range(n):                     # Euler, en corrigeant la pente
        v_essai = v + a(v) * dt
        v = v + (a(v) + a(v_essai)) / 2 * dt
    return v

for nom, m, D in [("0.43 kg, 22 cm", 0.43, 0.22), ("1.72 kg, 22 cm", 1.72, 0.22),
                  ("0.06 kg,  7 cm", 0.06, 0.07)]:
    v_lim = sqrt(8 * m * 9.81 / (1.2 * 0.25 * pi * D**2))
    t_lim = v_lim / 9.81
    print(f"{nom} : {v_lim:.1f} m/s, {t_lim:.2f} s")
    for t in [0.5, 1, 2]:
        v = chute(m, D, t * t_lim)
        print(f"   t* = {t:3} : {v:4.1f} m/s   v* = {v / v_lim:.3f}")
