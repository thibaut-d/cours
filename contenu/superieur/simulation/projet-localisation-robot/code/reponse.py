import numpy as np
from fusion import ekf
from nuage import filtre
from tournee import tournee

X, *releves = tournee()
filtres = {"EKF": ekf(*releves), "nuage": filtre(*releves)}
for nom, (x, P, *_) in filtres.items():
    e = np.hypot(*(x[:, :2] - X[:, :2]).T)
    m = 1.96 * np.sqrt(np.diag(P[-1]))
    print(f"{nom:5s}  x {x[-1, 0]:.2f} ± {m[0]:.2f}  y {x[-1, 1]:.2f} ± {m[1]:.2f} m",
          f"  écart {e[-1]:.2f} m, au pire {e.max():.2f} m")
print(f"vrai   x {X[-1, 0]:.2f}  y {X[-1, 1]:.2f} m")
