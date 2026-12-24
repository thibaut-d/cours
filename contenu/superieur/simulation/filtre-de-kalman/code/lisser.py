import numpy as np
from kalman import F, filtrer, journee

X, z = journee()
x, P, xp, Pp, *_ = filtrer(z)
xs, Ps = x.copy(), P.copy()
for k in range(len(z) - 2, -1, -1):
    M = np.linalg.solve(Pp[k + 1], F @ P[k]).T
    xs[k] = x[k] + M @ (xs[k + 1] - xp[k + 1])
    Ps[k] = P[k] + M @ (Ps[k + 1] - Pp[k + 1]) @ M.T
for k in (0, 5, 47, 95, 143):
    f, s = 1.96 * P[k, 1, 1] ** 0.5, 1.96 * Ps[k, 1, 1] ** 0.5
    print(f"{(k + 1) / 6:5.2f} h  {x[k, 1]:5.2f} ± {f:.2f}  {xs[k, 1]:5.2f} ± {s:.2f}  vrai {X[k, 1]:5.2f}")
