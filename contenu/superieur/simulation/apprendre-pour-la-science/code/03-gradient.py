import numpy as np

rng = np.random.default_rng(2026)
x = rng.normal(size=(50, 2))  # 50 mesures, 2 entrées
y = np.sin(x[:, :1]) + 0.5 * x[:, 1:]
P = [rng.normal(size=(2, 4)), rng.normal(size=(1, 4)), rng.normal(size=(4, 1)), np.zeros((1, 1))]

def perte(P):
    W, b, v, c = P
    return np.mean((np.tanh(x @ W + b) @ v + c - y)**2)

def gradient(P, faute=False):
    W, b, v, c = P
    h = np.tanh(x @ W + b)  # aller
    mu_y = 2 * (h @ v + c - y) / len(x)  # retour
    mu_z = mu_y @ v.T * (1 if faute else 1 - h**2)
    return [x.T @ mu_z, mu_z.sum(0, keepdims=True), h.T @ mu_y, mu_y.sum(0, keepdims=True)]

d = [rng.normal(size=p.shape) for p in P]  # une direction au hasard
bouger = lambda pas: perte([p + pas * u for p, u in zip(P, d)])
pente = [sum(np.sum(G * u) for G, u in zip(gradient(P, f), d)) for f in (False, True)]
print(sum(p.size for p in P), "paramètres")
for pas in (0.1, 0.01, 0.001):
    centree = (bouger(pas) - bouger(-pas)) / (2 * pas)
    print(f"{pas:5}  juste {abs(centree - pente[0]):.0e}   faute {abs(centree - pente[1]):.0e}")
