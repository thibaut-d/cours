import numpy as np

m, r, K = 1001, 0.24, 40_000
x = np.arange(m) / (m - 1)
exact = 100 * (1 - 4 * r * np.sin(np.pi / (2 * (m - 1))) ** 2) ** K
print(f"exact   {exact:.2f}")

for type_nombre in (np.float64, np.float32):
    T = (100 * np.sin(np.pi * x)).astype(type_nombre)
    N, q = T.copy(), type_nombre(r)
    for k in range(K):
        N[1:-1] = T[1:-1] + q * (T[:-2] + T[2:] - 2 * T[1:-1])
        T, N = N, T
    print(f"{type_nombre.__name__} {T[m // 2]:.2f} {T.nbytes}")
