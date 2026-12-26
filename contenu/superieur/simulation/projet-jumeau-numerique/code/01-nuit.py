import numpy as np

rng = np.random.default_rng(2026)
C, G, dehors = 400, 40, 5            # Wh/K, W/K, °C
t = np.arange(10)                    # dix relevés, de 22 h à 7 h
chauffe = np.maximum(0, t - 5.48)    # heures de chauffe à fond déjà faites
depart = np.exp(-t * G / C)          # ce qui reste de l’écart du soir
un_watt = (1 - depart) / G           # effet de 1 W toute la nuit
un_watt_fin = (1 - np.exp(-chauffe * G / C)) / G  # et pendant la chauffe seule
A = np.column_stack([depart, un_watt, un_watt_fin])

for P in (1200, 1200, 1000, 1000):   # vraie puissance, cachée au calcul
    w = rng.normal(0, 60)            # chaleur ignorée cette nuit-là
    air = dehors + 15 * depart + w * un_watt + P * un_watt_fin
    lu = air + rng.normal(0, 0.2, 10)
    x = np.linalg.lstsq(A, lu - dehors)[0]
    print(f"P = {P} W -> {x[2]:.0f} W")
