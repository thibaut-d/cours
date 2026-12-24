import numpy as np
from fusion import ekf
from tournee import tournee

for sr in (0.008, 0.015):  # m par seconde
    nis = ddl = 0
    dedans, nees = [], []
    for graine in range(60):
        X, *releves = tournee(graine, incidents=False)
        x, P, khi2, n, _, _ = ekf(*releves, sr=sr)
        e = x[:, :2] - X[:, :2]
        q = np.array([a @ np.linalg.solve(C[:2, :2], a) for a, C in zip(e, P)])
        nis, ddl = nis + khi2.sum(), ddl + n.sum()
        nees.append(q.mean())
        dedans.append(np.mean(q < 5.99))
    print(f"{1000 * sr:2.0f} mm   innovations {nis / ddl:.2f}",
          f"  erreur vraie {np.mean(nees) / 2:.2f}   dans l'ellipse {100 * np.mean(dedans):.0f} %")
