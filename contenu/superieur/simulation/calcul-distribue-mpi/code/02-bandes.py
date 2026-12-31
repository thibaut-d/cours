import numpy as np

m, r, p = 1000, 0.24, 4                      # côté de la plaque, r, nombre de processus
T = np.zeros((m, m))
T[250:500, 250:500] = 100.0                  # un carré chaud


def pas(T):
    N = T.copy()
    N[1:-1, 1:-1] += r * (T[1:-1, :-2] + T[1:-1, 2:] + T[:-2, 1:-1] + T[2:, 1:-1] - 4 * T[1:-1, 1:-1])
    return N


lots = np.array_split(np.arange(1, m - 1), p)
bandes = [T[b[0] - 1:b[-1] + 2].copy() for b in lots]    # la bande, et une rangée de plus de chaque côté
envoyes = 0
for _ in range(200):
    for haut, bas in zip(bandes, bandes[1:]):            # l'échange des bords
        haut[-1], bas[0] = bas[1], haut[-2]
        envoyes += 2 * m
    bandes = [pas(b) for b in bandes]                    # chacun calcule sa bande
    T = pas(T)                                           # la même plaque, d'un seul tenant

reunie = np.vstack([bandes[0][:1], *[b[1:-1] for b in bandes], bandes[-1][-1:]])
print([b.shape for b in bandes])
print("nombres envoyés par pas :", envoyes // 200)
print("identiques :", np.array_equal(reunie, T), " écart max :", np.abs(reunie - T).max())
