C, dT, P = 1.44e6, 9.5, 600  # J/K, K, W

E = C * dT
E2 = float(f"{E:.1e}")  # deux chiffres
for e in [E, E2]:
    t = e / P / 3600
    print(f"{e / 1e6:.2f} MJ {t:.2f} h = {t:.2g} h")
