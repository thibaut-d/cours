def aller(F, h, n):
    etats = [(0.2, 0.0)]
    for k in range(n):
        x, v = etats[-1]
        a = -100 * x - 2 * v - F * v / (v * v + 0.01) ** 0.5
        etats.append((x + h * v, v + h * a))
    return etats

def retour(etats, F, h, decalage):
    mx, mv, g = 1.0, 0.0, 0.0
    for k in range(len(etats) - 2, -1, -1):
        v = etats[k + decalage][1]
        r = (v * v + 0.01) ** 0.5
        g -= h * mv * v / r
        mx, mv = mx - 100 * h * mv, mv + h * mx - h * (2 + 0.01 * F / r**3) * mv
    return 1000 * g

for n in (100, 200, 400):
    h, d, etats = 1 / n, 1e-5, aller(1, 1 / n, n)
    diff = 500 * (aller(1 + d, h, n)[-1][0] - aller(1 - d, h, n)[-1][0]) / d
    print(f"h = {h:.4f} s : {diff:.2f}  {retour(etats, 1, h, 0):.2f}  {retour(etats, 1, h, 1):.2f} mm/N")
