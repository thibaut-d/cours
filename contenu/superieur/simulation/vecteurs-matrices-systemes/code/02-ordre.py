import numpy as np

E = np.array([[2, 0], [0, 1]])
R = np.array([[0, -1], [1, 0]])
print(R @ E)
print(E @ R)
