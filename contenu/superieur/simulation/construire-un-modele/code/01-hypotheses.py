def nuit(G=40, C=1.44e6, P=0, fin=5, lien=0):
    air = murs = 20.0  # °C à 22 h
    legere = 1e5 if lien else C  # J/K qui suivent l'air
    for k in range(3600):  # 10 h, par pas de 10 s
        dehors = 5 + (fin - 5) * k / 3600
        q = lien * (murs - air)  # W, des murs vers l'air
        air += (P + q - G * (air - dehors)) * 10 / legere
        murs -= q * 10 / 1.34e6
    return air

cas = {"G = 60 W/K": dict(G=60), "fin = -4 °C": dict(fin=-4),
       "lien = 200 W/K": dict(lien=200), "P = 80 W": dict(P=80),
       "C = 2.88 MJ/K": dict(C=2.88e6), "C + 0.0008 MJ/K": dict(C=1.44e6 + 800),
       "G = 60, fin = -4": dict(G=60, fin=-4)}
ref = nuit()
print(f"{'ref':16} {ref:6.2f} °C")
for nom, c in cas.items():
    T = nuit(**c)
    print(f"{nom:16} {T:6.2f} °C {T - ref:+z6.2f}")
