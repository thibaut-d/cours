import numpy as np

P = np.random.default_rng(2026).integers(0, 101, (20, 2))      # 20 villes, km
D = np.rint(np.hypot(*(P[:, None] - P[None]).T)).astype(np.int16)
n = 19                                    # villes à visiter, sans le dépôt 0
S = np.arange(2**n)                       # un groupe de villes = un nombre binaire
taille = np.bitwise_count(S)
C = np.full((n, 2**n), 9999, np.int16)    # C[j, groupe], en km
for j in range(n):
    C[j, 1 << j] = D[0, j + 1]
for k in range(2, n + 1):
    for j in range(n):
        s = S[(taille == k) & (S >> j & 1 == 1)]
        C[j, s] = (C[:, s ^ (1 << j)] + D[1:, j + 1, None]).min(axis=0)
boucle = (C + D[1:, :1]).min(axis=0)      # avec le retour au dépôt
print("cases :", n * 2**n, "; meilleure tournée :", boucle[-1], "km")
print("plus courte tournée selon le nombre de villes, dépôt compris :")
print(0, *[boucle[taille == k].min() for k in range(1, n + 1)])

s, trajet = 2**n - 1, [int(np.argmin(C[:, -1] + D[1:, 0]))]
while len(trajet) < n:                    # remonter le tableau
    s ^= 1 << trajet[-1]
    trajet.append(int(np.argmin(C[:, s] + D[1:, trajet[-1] + 1])))
print(0, *[j + 1 for j in trajet], 0)
