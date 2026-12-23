import numpy as np
from scipy import sparse
from scipy.sparse.linalg import cg, gmres

N = 32
T = sparse.diags_array([-1., 2., -1.], offsets=[-1, 0, 1], shape=(N, N))
V = sparse.diags_array([-1., 1.], offsets=[-1, 0], shape=(N, N))
I = sparse.eye_array(N)
A = sparse.csr_array(sparse.kron(I, T) + sparse.kron(T, I))
F = sparse.csr_array(A + sparse.kron(I, V))  # un courant ajoute 1 W/K vers la droite
l, c = np.divmod(np.arange(N * N), N)
b = np.where((l < N / 2) & (c < N / 2), 1., 0.)  # W

def essai(nom, resoudre, B, **options):
    x, info = resoudre(B, b, rtol=1e-6, **options)
    r = np.linalg.norm(b - B @ x) / np.linalg.norm(b)
    print(f"{nom:6s} info = {info:4d}  {r < 1.01e-6}")

essai("cg A", cg, A)
essai("cg A", cg, A, maxiter=40)
essai("cg F", cg, F, maxiter=1000)
essai("gmres F", gmres, F)
