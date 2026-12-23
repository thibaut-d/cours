def suivre(C, R, y, dt, entree):
    suite = [y]
    for x in entree:
        y += dt * (x - (y - 5) / R) / C
        suite.append(y)
    return suite

marche = [0] * 800 + [1] * 400     # 100 pas par heure ou par seconde
P = [600 * m for m in marche]      # W
i = [0.0015 * m for m in marche]   # A
T = suivre(1.44e6, 1 / 40, 20, 36, P)
v = suivre(1e-3, 10e3, 20, 0.01, i)

for k in [0, 400, 800, 1000, 1200]:
    print(f"{k // 100:2} h {T[k]:6.2f} °C   |   {k // 100:2} s {v[k]:6.2f} V")
