import numpy as np

A = np.array([[1, 1, 0], [0, 1, 1], [1, 0, -1]])
x = np.array([5, 8, 7])
d = np.array([1, -1, 1])
for s in [-5, 0, 1, 8]:
    print(x + s * d, A @ (x + s * d))
