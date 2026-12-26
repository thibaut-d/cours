import numpy as np
from scipy.optimize import linprog

def dehors(h):
    return -13 if 18 <= h < 24 else 5

def premiere(T, h, N):  # le plan des N heures à venir ; rend sa première puissance
    G = np.array([[2.5 * 0.9 ** (i - j) if j <= i else 0 for j in range(N)] for i in range(N)])
    libre = []
    for j in range(N):
        T = 0.9 * T + 0.1 * dehors(h + j)
        libre.append(T)
    libre, un, zero = np.array(libre), np.eye(N), np.zeros((N, N))
    cout = np.r_[np.full(N, 10), np.full(N, 1000)]  # 1 000 centimes par °C manquant
    r = linprog(cout, np.block([[-G, -un], [G, zero]]), np.r_[libre - 19, 21 - libre], bounds=[(0, 1.2)] * N + [(0, None)] * N)
    return r.x[0]

for N in (1, 3, 6, 8, 12):
    air = [19.0]
    for h in range(6, 30):
        air.append(0.9 * air[-1] + 0.1 * dehors(h) + 2.5 * premiere(air[-1], h, N))
    print(f"horizon {N:2d} h : {air[12]:.2f} °C à 18 h, au plus froid {min(air) + 1e-9:.2f} °C")
