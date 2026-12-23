import numpy as np

v, Co = 343, 0.7
def pas(p, q):                          # q : un pas avant p
    P = np.pad(p, 1, mode='reflect')    # nœuds fantômes
    voisins = P[2:, 1:-1] + P[:-2, 1:-1] + P[1:-1, 2:] + P[1:-1, :-2]
    return 2*p - q + Co**2 * (voisins - 4*p)

f = v / 2 * np.hypot(2/6, 1/4)          # fréquence du mode (2, 1)
print(f"f = {f:.2f} Hz")
for m in (5, 10, 20, 40):               # cases par mètre
    x, y = np.arange(6*m + 1) / m, np.arange(4*m + 1) / m
    forme = np.outer(np.cos(2*np.pi*x/6), np.cos(np.pi*y/4))
    q, n = forme, 20 * m
    p = (pas(q, q) + q) / 2             # premier pas : demi-terme
    for k in range(1, n):
        p, q = pas(p, q), p
    exact = forme * np.cos(2*np.pi * f * n*Co/(m*v))
    print(f"{100/m:4.1f} cm : {abs(p - exact).max():.6f} Pa")
