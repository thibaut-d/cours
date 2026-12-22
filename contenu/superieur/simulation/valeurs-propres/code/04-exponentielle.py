import numpy as np
from scipy.linalg import expm

A = np.array([[-0.15, 0.05], [0.05, -0.15]])
x0 = np.array([15, 5])
P = np.array([[1, 1], [1, -1]])
t = 10
exp_D = np.diag(np.exp(np.array([-0.1, -0.2]) * t))
print((expm(A * t) @ x0).round(2))
print((P @ exp_D @ np.linalg.inv(P) @ x0).round(2))
print((np.exp(A * t) @ x0).round(2))
