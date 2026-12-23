from math import isclose

import numpy as np

print(isclose(10, 11, rel_tol=0.095), isclose(11, 10, rel_tol=0.095))
print(np.isclose(10, 11, rtol=0.095, atol=0), np.isclose(11, 10, rtol=0.095, atol=0))
print(isclose(1e-9, 2e-9), np.isclose(1e-9, 2e-9))
