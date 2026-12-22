P = 600  # W
unites = {"J": 1, "kJ": 1000, "Wh": 3600, "kWh": 3600000}

for nom, joules in unites.items():
    E = 4000 * joules
    t = E / P
    print(f"4000 {nom:3} {t:8.0f} s {t / 3600:8.3f} h")
