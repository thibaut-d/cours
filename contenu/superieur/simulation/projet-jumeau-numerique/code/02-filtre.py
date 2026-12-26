import numpy as np

rng = np.random.default_rng(2026)
x = np.array([1200.0, 0.0])          # P en W, usure v en W par jour
doute = np.diag([30.0**2, 0.5**2])
F, H = np.array([[1, -1], [0, 1]]), np.array([1, 0])
Q, R = np.diag([2.0**2, 0.3**2]), 51.0**2
for nuit in range(1, 151):
    vraie = 1200 - 2 * max(0, nuit - 30)       # usure dès la nuit 31
    z = vraie + rng.normal(0, 51)              # ce que dit l’essai de la nuit
    x, doute = F @ x, F @ doute @ F.T + Q      # prévoir
    K = doute @ H / (H @ doute @ H + R)        # corriger
    x, doute = x + K * (z - H @ x), doute - np.outer(K, H @ doute)
    if nuit in (30, 50, 70, 90, 110):
        P, v = x
        jours = f"{(P - 1000) / v:.0f}" if v > 0.5 else "-"
        print(f"{nuit:3d} : P = {P:.0f} W ({vraie}), v = {v + 0:z.1f}, {jours} ({130 - nuit})")
