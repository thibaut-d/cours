import numpy as np

A = np.array([[60, -20, 0], [-20, 80, -20], [0, -20, 60]])
b = np.array([600, 0, 0])
x = np.linalg.solve(A, b)
print(x.round(2))
print((5 + x).round(2))
print(np.allclose(A @ x, b))
