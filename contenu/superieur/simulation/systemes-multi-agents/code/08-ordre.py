import numpy as np

L, N = 400, 90  # 3 km en cercle, 90 voitures : 30 par km, sans hasard


def debit(sens, photo):
    x, v, total = np.arange(N) * L // N, np.zeros(N, int), 0
    for t in range(600):
        vu = x.copy() if photo else x  # une photo de la route, ou la route en direct
        for i in range(N)[::sens]:
            d = (vu[(i + 1) % N] - x[i] - 1) % L  # cellules vides devant
            v[i] = min(v[i] + 1, 5, d)
            x[i] = (x[i] + v[i]) % L
        total += v.sum() * (t >= 300)
    return 3600 * total / (300 * L)


print(f"1  {debit(1, True):5.0f}  {debit(-1, True):5.0f}  /h")
print(f"2  {debit(1, False):5.0f}  {debit(-1, False):5.0f}  /h")
