import numpy as np
from scipy import sparse

M = np.array([[4., -1, 0, 0], [-1, 4, 0, -1], [0, 0, 5, 0], [0, -1, 0, 3]])
C = sparse.csr_array(M)
print(C.data)
print(C.indices)
print(C.indptr)

def plaque(N):  # N x N points, 1 W/K entre voisins
    T = sparse.diags_array([-1., 2., -1.], offsets=[-1, 0, 1], shape=(N, N))
    I = sparse.eye_array(N)
    return sparse.csr_array(sparse.kron(I, T) + sparse.kron(T, I))

print(plaque(3).toarray().astype(int)[4])
A = plaque(1000)
octets = [int(v.nbytes) for v in (A.data, A.indices, A.indptr)]
print(A.shape, A.nnz)
print(octets, sum(octets))
print(8 * A.shape[0] ** 2)
