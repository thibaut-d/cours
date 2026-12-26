import numpy as np
from carrefour import arrivees, bilan

def avancer(v, vert, rng, p, L):  # v : -1 case vide, sinon 0, 1 ou 2
    ici = v >= 0
    d1, d2 = np.roll(ici, -1, 1), np.roll(ici, -2, 1)  # cases prises devant
    d1[:, -1], d2[:, -2:] = False, False
    if not vert:
        d1[:, L - 1], d2[:, L - 2] = True, True
    w = np.minimum(np.minimum(v + 1, 2), np.where(d1, 0, np.where(d2, 1, 2)))
    w = np.where(ici, np.maximum(w - (rng.random(v.shape) < p), 0), -1)
    neuf = np.where(w == 0, 0, -1)
    for k in (1, 2):
        neuf[:, k:][w[:, :-k] == k] = k
    return neuf, (w[:, L - 1] > 0) | (w[:, L - 2] == 2)

def simuler(u, lam, T, g, rng, p=0.15, L=100):
    vient, v = u < lam / 3600, np.full((len(u), L + 9), -1)
    trajet, entree, total = round(L / (2 - p)), 0, 0
    for t in range(6000):
        v, passe = avancer(v, (t - trajet) % T < g, rng, p, L)
        total = total + passe * (t - trajet)
        entree = entree + (vient[:, t] if t < 3600 else 0)
        place = (entree > 0) & (v[:, 0] < 0)
        v[place, 0], entree = 2, entree - place
    return (total - (vient * np.arange(3600)).sum(axis=1)).sum() / vient.sum()

if __name__ == "__main__":
    rng = np.random.default_rng(2026)
    v, sortis = np.full((1000, 109), -1), 0
    v[:, 60:100] = 0  # 40 voitures arrêtées, 28 s de vert
    for t in range(28):
        v, passe = avancer(v, True, rng, 0.15, 100)
        sortis += passe.mean()
    print(f"{sortis:.1f}")
    u = rng.random((20, 3600))
    for lam, T, g in ((600, 60, 26), (800, 50, 28), (800, 60, 26)):
        A = arrivees(u, lam)
        w = bilan(A, T, g)[0].sum() / A[1].sum()
        print(lam, T, g, f"{w:.1f}  {simuler(u, lam, T, g, rng):.1f} s")
