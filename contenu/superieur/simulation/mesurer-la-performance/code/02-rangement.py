import numpy as np

A = np.arange(12).reshape(3, 4)
F = np.asfortranarray(A)
print(A)
print(np.array_equal(A, F))
print(A.strides, F.strides)
print(A.ravel(order="K"))
print(F.ravel(order="K"))
print(A.T.strides, np.shares_memory(A, A.T))
