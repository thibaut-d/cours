import numpy as np

a1 = np.array([1, 0, 1])
a2 = np.array([1, 1, 0])
for b in [np.array([13, 15, -2]), np.array([13, 15, 10])]:
    t = b[1]
    s = b[2]
    m = s * a1 + t * a2
    print(s, t, m, np.allclose(m, b))
