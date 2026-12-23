import numpy as np


def petit(a, m=2048):
    x = [0]
    while len(x) < m:
        x.append((a * x[-1] + 1) % m)
    return np.array(x) / m


rng = np.random.default_rng(2026)
listes = {"a = 257": petit(257), "a =  65": petit(65), "NumPy  ": rng.random(2048)}
print("         mean   var    0/256")
for nom, u in listes.items():
    v = np.roll(u, -1)  # le nombre suivant
    cases = np.histogram2d(u, v, 16, [[0, 1], [0, 1]])[0]
    vides = np.sum(cases == 0)
    print(f"{nom}  {u.mean():.3f}  {u.var():.4f}  {vides:3d}")
