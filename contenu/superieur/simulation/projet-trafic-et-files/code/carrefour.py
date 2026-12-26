import numpy as np

def arrivees(u, lam):  # une ligne par heure, une colonne par seconde
    vient = u < lam / 3600
    n = vient.sum(axis=1)
    a = np.full((len(u), n.max()), 10**6, dtype=np.int32)
    a[np.arange(n.max()) < n[:, None]] = np.nonzero(vient)[1]
    return a, n

def departs(a, T, g, c=1):
    tour, reste = np.divmod(a, T)
    y = tour * g + np.minimum(reste, g)  # horloge du vert
    for v in range(c):
        e = 2 * np.arange(y[:, v::c].shape[1], dtype=np.int32)
        y[:, v::c] = np.maximum.accumulate(y[:, v::c] - e, axis=1) + e
    return y + y // g * (T - g)

def bilan(A, T, g, c=1, k=40):
    a, n = A
    d, vraie = departs(a, T, g, c), a < 10**6
    loin = (d[:, :-k * c] + 2 * k > a[:, k * c:]) & vraie[:, k * c:]
    return ((d - a) * vraie).sum(axis=1), loin.any(axis=1)

if __name__ == "__main__":
    a = np.array([[20, 27, 30, 45, 61]])
    print(a[0], "s")
    print(departs(a, 60, 26)[0], "s")
