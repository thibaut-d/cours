import numpy as np
from carrefour import arrivees, bilan

def regler(A, B, lamA, lamB, c):
    essais, nA, nB = [], A[1].sum(), B[1].sum()
    for T in range(40, 121, 10):
        for gA in range(10, T - 17, 2):
            gB = T - 8 - gA  # 8 s perdues par cycle
            if 1800 * c * gA <= lamA * T or 1800 * gB <= lamB * T:
                continue  # charge de 1 ou plus
            wA, loin = bilan(A, T, gA, c)
            wB = bilan(B, T, gB)[0].sum()
            tous = (wA.sum() + wB) / (nA + nB)
            essais.append((tous, T, gA, gB, wA.sum() / nA, wB / nB, loin.mean()))
    bons = [e for e in essais if max(e[4:6]) <= 40 and e[6] <= 0.05]
    return min(bons, default=None), essais

if __name__ == "__main__":
    uA, uB = np.random.default_rng(2026).random((2, 200, 3600))
    A, B = arrivees(uA, 800), arrivees(uB, 400)
    for c in (1, 2):
        m, essais = regler(A, B, 800, 400, c)
        print(c, len(essais), m[1:4], *(f"{x:.1f} s" for x in m[4:6]), f"{m[6]:.1%}")
