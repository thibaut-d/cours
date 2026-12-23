def effet(P, seuil=100):
    """Degrés gagnés à 8 h avec P watts, coupés au-dessus du seuil."""
    T = T0 = 20.0  # avec, puis sans chauffage
    for k in range(3600):  # 10 h, par pas de 10 s
        chauffe = P if T < seuil else 0
        T += (chauffe - 40 * (T - 5)) * 10 / 1.44e6
        T0 += -40 * (T0 - 5) * 10 / 1.44e6
    return T - T0

for seuil in (100, 12):
    a, b, ab = effet(200, seuil), effet(400, seuil), effet(600, seuil)
    print(f"{seuil:3} °C : {a:.2f} + {b:.2f} = {a + b:.2f} ; {ab:.2f}")
