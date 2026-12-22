import numpy as np

T = np.array([
    [20.0, 20.4, 19.6],
    [10.5, 11.0, 10.3],
    [7.0, 7.3, 6.7],
    [5.7, 6.3, 5.2],
])
print(T.shape)
print(T[2, 1])
print(T.mean(axis=0).round(2))
print(T.mean(axis=1).round(2))
