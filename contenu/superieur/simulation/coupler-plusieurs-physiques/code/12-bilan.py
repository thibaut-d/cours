C1, C2, P = 500, 250, 300  # piece, eau (J/K), W


def calcul(h, tours, part=1.0):
    T, F = 20.0, 0.0  # temperature, flux vers l'eau
    for n in range(60 // h):
        for tour in range(tours):
            neuf = T + h * (P - part * F) / C1  # piece
            F = C2 * (neuf - T) / h  # eau
        T = neuf
    garde = (C1 + C2) * (T - 20)
    return T, garde - 60 * P


print(f"exact {20 + 60 * P / (C1 + C2):7.1f} °C")
for h in (10, 5):
    print(f"h = {h} s")
    for nom, reglage in (("1", (1,)), ("60", (60,)), ("90 %", (60, 0.9))):
        T, trop = calcul(h, *reglage)
        print(f"{nom:>5}{T:7.1f} °C{trop:z7.0f} J")
