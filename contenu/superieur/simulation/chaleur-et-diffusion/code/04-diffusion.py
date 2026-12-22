beton = 1.6 / 2.0e6
sucre = 6.7e-10

for L in [0.10, 0.20, 0.40]:
    t = L**2 / beton
    print(f"{L * 100:4.1f} cm : {t / 3600:5.1f} h")
for L in [0.0001, 0.003, 0.03]:
    t = L**2 / sucre
    print(f"{L * 1000:4.1f} mm : {t:9.0f} s = {t / 86400:7.4f} d")
