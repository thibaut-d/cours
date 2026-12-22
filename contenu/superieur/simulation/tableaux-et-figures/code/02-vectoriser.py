import numpy as np

t = np.arange(0, 40, 10)
T = 5 + 15 * np.exp(-t / 10)
print(t)
print(T.round(2))
