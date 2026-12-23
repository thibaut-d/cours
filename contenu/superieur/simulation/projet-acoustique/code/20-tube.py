import numpy as np

Co, dx = 0.7, 0.05
x = np.arange(241) * dx                 # tube de 12 m
bosse = lambda c: np.exp(-((x - c) / 0.6)**2)
for z in (39, 3, 1, 1/3):
    a = np.zeros(241)
    a[-1] = Co / z                      # la paroi est au bout droit
    q, p = bosse(6), bosse(6 + Co*dx)   # 1 Pa, vers la droite
    for k in range(342):                # aller-retour : 12 m
        P = np.pad(p, 1, mode='reflect')
        lap = P[2:] - 2*p + P[:-2]
        p, q = (2*p - (1 - a)*q + Co**2 * lap) / (1 + a), p
    R = p[abs(p).argmax()] + 0.0
    print(f"z = {z:5.2f} : R = {R:z5.2f}, alpha = {1 - R**2:.2f}, 4z/(z+1)² = {4*z/(z+1)**2:.2f}")
