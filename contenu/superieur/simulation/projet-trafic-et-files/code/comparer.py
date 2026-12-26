import numpy as np
from carrefour import arrivees, bilan

uA, uB = np.random.default_rng(2027).random((2, 1000, 3600))
A, B = arrivees(uA, 800), arrivees(uB, 400)
nA, nB, R = A[1], B[1], []
plans = (60, 26, 26, 1), (50, 28, 14, 1), (60, 26, 26, 2), (40, 18, 14, 2), (60, 36, 16, 1)
for T, gA, gB, c in plans:
    wA, loin = bilan(A, T, gA, c)
    wB = bilan(B, T, gB)[0]
    R.append((wA + wB) / (nA + nB))
    rues = wA.sum() / nA.sum(), wB.sum() / nB.sum(), (wA + wB).sum() / (nA + nB).sum()
    print(c, T, gA, *(f"{x:5.1f}" for x in rues), "s", f"{loin.mean():6.1%}")
marge = lambda v: 2.093 * (v / 20)**0.5  # à 95 %, pour 20 heures
for i, j in ((1, 3), (1, 4)):
    x = R[i] - R[j]
    paires, separees = x.var(ddof=1), R[i].var(ddof=1) + R[j].var(ddof=1)
    print(f"{x.mean():z.2f} s  ± {marge(paires):.2f}  ± {marge(separees):.2f}")
