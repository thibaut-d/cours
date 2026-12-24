import numpy as np

def residu(x, b):  # b - A x sur la tige, 1 W/K entre voisins
    r = b - 2 * x
    r[1:] += x[:-1]
    r[:-1] += x[1:]
    return r

N, passes = 31, 4
i = np.arange(1, N + 1)
print("  k   w = 1   w = 2/3")
for k in 1, 4, 16, 24, 31:  # nombre de bosses
    reste = []
    for w in 1, 2 / 3:
        e = np.sin(k * np.pi * i / (N + 1))
        debut = np.linalg.norm(e)
        for _ in range(passes):
            e = e + w * residu(e, 0) / 2  # b = 0 : x est l'erreur, au signe près
        reste.append(100 * np.linalg.norm(e) / debut)
    print(f"{k:3d} {reste[0]:5.0f} % {reste[1]:6.1f} %")
