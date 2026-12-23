import numpy as np

m, k, F0 = 1, 100, 1
w = np.linspace(0, 20, 200001)
for c in [1, 2, 5, 10, 14, 15, 20]:
    zeta = c / (2 * (m * k) ** 0.5)
    A = 100 * F0 / np.sqrt((k - m * w**2) ** 2 + (c * w) ** 2)
    i = A.argmax()
    print(f"zeta = {zeta:.2f}  {w[i]:5.2f} rad/s  {A[i]:5.2f} cm")
