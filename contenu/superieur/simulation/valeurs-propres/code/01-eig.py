import numpy as np

K = np.array([[2, -1], [-1, 2]])
val, V = np.linalg.eig(K)
print(val.round(3))
print(V.round(3))
for i in range(2):
    v = V[:, i]
    print(val[i].round(3), np.allclose(K @ v, val[i] * v))
