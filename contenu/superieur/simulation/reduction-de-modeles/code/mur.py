import numpy as np
from scipy import sparse
from scipy.sparse.linalg import splu

def section(d):  # mur de 20 cm x 50 cm, un point tous les d mètres
    nx, ny = round(0.20 / d), round(0.50 / d)
    x, y = (np.arange(nx) + 0.5) * d, (np.arange(ny) + 0.5) * d
    isolant = (x[:, None] < 0.06) & ((y < 0.15) | (y > 0.25))
    lam = np.pad(np.where(isolant, 0.04, 1.6), 1)  # W/(m K)
    cap = np.pad(np.where(isolant, 4e4, 2e6), 1)  # J/(m3 K)
    C = d * d / 4 * (cap[1:, 1:] + cap[1:, :-1] + cap[:-1, 1:] + cap[:-1, :-1])
    g = np.r_[(lam[1:-1, 1:] + lam[1:-1, :-1]).ravel(), (lam[1:, 1:-1] + lam[:-1, 1:-1]).ravel()] / 2
    n = np.arange(C.size).reshape(C.shape)
    a, b = np.r_[n[:-1].ravel(), n[:, :-1].ravel()], np.r_[n[1:].ravel(), n[:, 1:].ravel()]
    G = sparse.coo_array((g, (a, b)), shape=(C.size, C.size))
    G = G + G.T  # W/K entre voisins
    face = np.full(ny + 1, d)
    face[[0, -1]] /= 2  # une demi-case à chaque bout
    s, piece = np.zeros((2, *C.shape))
    s[0], piece[-1] = face, 8 * face  # dehors ; pièce, 8 W/(m2 K)
    K0 = sparse.diags_array(G.sum(axis=0) + piece.ravel()) - G
    return C.ravel(), K0.tocsc(), s.ravel(), ny + 1

def nuit(mur, h, dehors, dt=600):  # w = T - 20 à chaque pas, départ compris
    C, K0, s, _ = mur
    F = splu((sparse.diags_array(C / dt + h * s) + K0).tocsc())
    W = [0 * C]
    for e in dehors:
        W.append(F.solve(C / dt * W[-1] + h * s * (e - 20)))
    return np.array(W).T

if __name__ == "__main__":
    for d in 0.01, 0.005, 0.001:
        print(f"{1000 * d:3.0f} mm {section(d)[0].size:7d}")
    mur = section(0.01)
    T = 20 + nuit(mur, 12, np.full(288, 10.0))  # 48 h, 10 °C dehors
    for k in 6, 36, 288:
        interieur = T[-mur[3]:, k]
        print(f"{k / 6:3.0f} h {interieur.min():6.2f} {interieur.max():6.2f}")
