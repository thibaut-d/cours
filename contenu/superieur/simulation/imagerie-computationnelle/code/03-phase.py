import numpy as np

dessin = """777770000000 777777700000 770000770000 770000770000 770009999000 770009999900
555559999900 555550999000 550000000000 550000000000 333333333333 333333333333"""
x = np.zeros((24, 24))
x[6:18, 6:18] = [[int(c) / 10 for c in v] for v in dessin.split()]
mesure = abs(np.fft.fft2(x))
carre = np.zeros((24, 24), bool)
carre[6:18, 6:18] = True
for part in (0, 0.9):
    z = np.random.default_rng([2026, 83, 9]).random((20, 24, 24)) * carre
    for tour in range(300):
        Z = np.fft.fft2(z)
        p = np.fft.ifft2(mesure * Z / np.maximum(abs(Z), 1e-9)).real
        dehors = z - part * p if part and tour < 250 else 0
        z = np.round(np.where(carre & (p >= 0), p, dehors), 5)
    ecart = ((abs(np.fft.fft2(z)) - mesure)**2).sum((1, 2)) / (mesure**2).sum()
    print(part, (ecart < 0.01**2).sum(), "/ 20")
