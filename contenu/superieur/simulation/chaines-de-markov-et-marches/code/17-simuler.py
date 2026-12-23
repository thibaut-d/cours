import numpy as np

M = np.array([[0.8, 0.4, 0.0],
              [0.2, 0.4, 0.2],
              [0.0, 0.2, 0.8]])
cumul = np.cumsum(M, axis=0)
rng = np.random.default_rng(2026)

etat = 0
jours = [etat]
for U in rng.random(10_000):
    etat = int(np.argmax(U <= cumul[:, etat]))
    jours.append(etat)

print(*jours[:24])
j = np.array(jours)
suite = j[1:][j[:-1] == 2]
print([round(float(np.mean(suite == k)), 3) for k in range(3)])
