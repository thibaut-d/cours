sigma = 5.67e-8
eps, S = 0.9, 1

for ecart in [1, 5, 20, 100, 400]:
    T2 = 15 + 273.15
    T1 = T2 + ecart
    Tm = (T1 + T2) / 2
    net = eps * sigma * S * (T1**4 - T2**4)
    droite = 4 * eps * sigma * Tm**3 * S * ecart
    print(f"{ecart:3} K : {net:7.1f} W   {droite:7.1f} W")
