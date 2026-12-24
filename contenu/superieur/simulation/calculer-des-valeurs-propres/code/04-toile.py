import numpy as np
from scipy import sparse
from scipy.sparse.linalg import eigsh

a, b = 400, 250                   # points en largeur, en hauteur
def ligne(n):
    return sparse.diags_array([-1., 2., -1.], offsets=[-1, 0, 1], shape=(n, n))
A = sparse.csc_array(sparse.kronsum(ligne(a), ligne(b)))
v0 = np.random.default_rng(2026).normal(size=a * b)
lam, U = eigsh(A, k=3, sigma=0, v0=v0)

def hertz(lam):
    return np.sqrt(1000 / 5e-5 * lam) / (2 * np.pi)
def coins(m, n):                  # valeur propre exacte de A
    return 4 - 2 * np.cos(m * np.pi / (a + 1)) - 2 * np.cos(n * np.pi / (b + 1))

print(A.shape, A.nnz)
for l, u in zip(lam, U.T):
    u = u.reshape(b, a)
    m = 1 + np.sum(np.diff(np.sign(u[60])) != 0)
    n = 1 + np.sum(np.diff(np.sign(u[:, 90])) != 0)
    toile = np.sqrt(2000) / 2 * np.hypot(m / 4.01, n / 2.51)
    print(f"{m} x {n}  {hertz(l):.4f}  {toile:.4f} Hz", abs(l / coins(m, n) - 1) < 1e-9)
