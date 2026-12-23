def tours(sx, sy):  # x = sx * u et y = sy * v ; on descend sur u et v
    u, v = 1.2 / sx, 2.4 / sy
    alpha = 2 / (400 * sx * sx + 100 * sy * sy)  # 2 / (lambda min + lambda max)
    n = 0
    while max(abs(sx * u - 1), abs(sy * v - 2)) > 0.001:  # 1 mm
        x, y = sx * u, sy * v
        gu = sx * (100 * y - 200 / (x * x))
        gv = sy * (100 * x - 400 / (y * y))
        u, v, n = u - alpha * gu, v - alpha * gv, n + 1
    return n

def kappa(sx, sy):  # a partir de la somme et du produit des valeurs propres
    s, p = 400 * sx**2 + 100 * sy**2, 30000 * (sx * sy)**2
    grande = (s + (s * s - 4 * p)**0.5) / 2
    return grande * grande / p

for sx, sy in ((1, 0.01), (1, 1), (1, 2)):
    print(sx, sy, f"kappa={kappa(sx, sy):.1f}", tours(sx, sy))
