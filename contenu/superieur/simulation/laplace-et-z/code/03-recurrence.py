import numpy as np
from scipy.signal import lfilter

# y[n] = 0.8 y[n-1] + 0.2 x[n]
x = np.zeros(6)
x[0] = 1
y = np.zeros(6)
for n in range(6):
    y[n] = 0.2 * x[n] + (0.8 * y[n - 1] if n > 0 else 0)
print(*(f"{v:.4f}" for v in y))
print(*(f"{v:.4f}" for v in lfilter([0.2], [1, -0.8], x)))
print(*(f"{v:.4f}" for v in lfilter([0.2], [1, 0.8], x)))
