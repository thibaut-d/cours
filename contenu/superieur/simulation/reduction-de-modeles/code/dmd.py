import numpy as np
from mur import nuit, section

t = np.arange(1, 757) / 6  # heures
T = 20 + nuit(section(0.01), 12, 5 + 5 * np.cos(2 * np.pi * (t - 15) / 24))
sondes = [51 * i + 40 for i in (0, 3, 6, 8, 11, 14, 17, 20)]
propre = T[sondes, 36::6]  # 8 sondes, une lecture par heure après 6 h

def dmd(Y, q, k):  # q heures empilées, k modes
    Z = np.vstack([Y[:, i:Y.shape[1] - q + 1 + i] for i in range(q)])
    U, sig, Wt = np.linalg.svd(Z[:, :-1], full_matrices=False)
    U = U[:, :k]
    return U, U.T @ Z[:, 1:] @ Wt[:k].T / sig[:k], U.T @ Z[:, -1]

if __name__ == "__main__":
    rng = np.random.default_rng(2026)
    for bruit, q in (0, 1), (0.1, 1), (0.1, 12):
        Y = propre + bruit * rng.normal(size=propre.shape)
        U, A, a = dmd(Y[:, :49], q, 4)
        val = np.linalg.eigvals(A)
        z = max(val, key=lambda v: v.imag)
        periode = 2 * np.pi / np.angle(z) if z.imag > 1e-9 else np.inf
        prevu = []
        for _ in range(24):
            a = A @ a
            prevu.append((U @ a)[-8:])
        ecart = np.array(prevu).T - propre[:, 49:73]
        print(f"{bruit:3.1f} {q:2d}  {periode:6.1f} h  {np.sqrt((ecart**2).mean()):5.2f} °C")
