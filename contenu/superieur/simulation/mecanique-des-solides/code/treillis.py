import numpy as np

E, S = 210000, 100                     # MPa, mm²
P = np.array([[400, 0], [0, 0], [0, 300], [0, -300]])
force = np.array([0, -6000, 0, 0, 0, 0, 0, 0])

def treillis(barres):                  # une barre : ses deux nœuds
    K = np.zeros((8, 8))
    for a, b in barres:
        d = P[a] - P[b]
        L = np.hypot(*d)
        t = np.r_[d, -d] / L           # allongement = t · U
        ab = [2*a, 2*a + 1, 2*b, 2*b + 1]
        K[np.ix_(ab, ab)] += E * S / L * np.outer(t, t)
    U = np.zeros(8)                    # seul le nœud 0 est libre
    U[:2] = np.linalg.solve(K[:2, :2], force[:2])
    print("U0 =", U[:2].round(3) + 0.0, "mm")
    for a, b in barres:
        d = P[a] - P[b]
        L = np.hypot(*d)
        N = E * S / L * (d / L) @ (U[2*a:2*a + 2] - U[2*b:2*b + 2])
        print(f"  N{a}{b} = {N / 1000:z6.2f} kN")
    R = (K @ U - force).reshape(4, 2)[1:] / 1000
    print("  R1, R2, R3 =", *(R.round(2) + 0.0), "kN")

treillis([(0, 1), (0, 2)])
treillis([(0, 1), (0, 2), (0, 3)])
