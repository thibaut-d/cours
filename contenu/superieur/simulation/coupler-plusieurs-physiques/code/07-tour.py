A = 12e-6 * 200  # mm de plus par degre

for P in (100, 300):  # chauffage, en W
    T = 20.0
    print(f"P = {P} W")
    for tour in range(1, 61):
        H = 0.2 + A * (T - 20)  # solide : fente, mm
        G = 1.5 * (H / 0.2) ** 3  # eau : W/K
        T = 20 + P / G  # chaleur : degres C
        if tour <= 4 or tour >= 59:
            print(f"{tour:4}{H:8.3f} mm{T:8.1f} °C")
