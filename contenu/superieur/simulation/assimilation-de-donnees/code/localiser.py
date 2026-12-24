import numpy as np

d = abs(np.arange(60)[:, None] - np.arange(60))  # distances entre stations
lues = np.arange(3, 60, 6)  # les 10 stations qui mesurent
a = np.exp(-1 / 8)

def cartes(g, R, N):  # erreurs liees entre voisines, ecart type 1
    x = g.normal(size=(R, N, 60))
    for i in range(1, 60):
        x[:, :, i] = a * x[:, :, i - 1] + np.sqrt(1 - a * a) * x[:, :, i]
    return x

def erreur(P):  # erreur typique apres la correction
    S = P[:, lues][:, :, lues] + 0.25 * np.eye(10)
    x = P[:, :, lues] @ np.linalg.solve(S, m[:, :, None])
    return np.sqrt(((x[:, :, 0] - vrai) ** 2).mean())

g = np.random.default_rng(2026)
vrai = cartes(g, 1000, 1)[:, 0]
m = vrai[:, lues] + g.normal(0, 0.5, (1000, 10))
print(f"B : {erreur(np.tile(a**d, (1000, 1, 1))):.2f}")
for N in (10, 20, 50):
    X = cartes(g, 1000, N)
    X = X - X.mean(1, keepdims=True)
    P = X.transpose(0, 2, 1) @ X / (N - 1)
    e = [erreur(P * np.clip(1 - d / D, 0, 1)) for D in (3, 6, 15, 30, 60)]
    print(f"{N} : {erreur(P):.2f} ;", *[f"{v:.2f}" for v in e])
