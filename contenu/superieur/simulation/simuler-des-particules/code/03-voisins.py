import numpy as np

def compter(n, coupure=2.5):
    L = (n / 0.6)**0.5          # 0,6 particule par unite d'aire
    r = np.random.default_rng(2026).uniform(0, L, (n, 2)).tolist()
    m = int(L // coupure)       # m x m cases
    cases = {}
    for i, (x, y) in enumerate(r):
        case = int(x / L * m), int(y / L * m)
        cases.setdefault(case, []).append(i)
    essais = utiles = 0
    for (a, b), ici in cases.items():
        for k in range(9):      # la case et ses 8 voisines
            autre = (a + k % 3 - 1) % m, (b + k // 3 - 1) % m
            for i in ici:
                for j in cases.get(autre, []):
                    if j < i:
                        essais += 1
                        x = abs(r[i][0] - r[j][0])
                        y = abs(r[i][1] - r[j][1])
                        d2 = min(x, L - x)**2 + min(y, L - y)**2
                        utiles += d2 < coupure**2
    return n * (n - 1) // 2, essais, utiles

for n in (1000, 4000, 16000):
    print(n, *compter(n))
