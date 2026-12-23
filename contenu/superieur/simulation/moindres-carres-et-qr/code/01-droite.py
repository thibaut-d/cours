import numpy as np

t = np.arange(100) / 10  # heures
bruit = np.random.default_rng(2026).normal(0, 0.2, 100)
y = np.round(5 + 15 * np.exp(-t / 10) + bruit, 1)  # °C
print(*y[:6], "...", *y[-3:])

A = np.column_stack([np.ones(100), t])
print(A.shape)
print(np.round(A.T @ A, 2))
print(np.round(A.T @ y, 2))

a, b = np.linalg.solve(A.T @ A, A.T @ y)
r = y - A @ [a, b]
print(f"T = {a:.2f} - {-b:.3f} t")
print(f"{np.sum(r**2):.2f}  {np.sqrt(np.mean(r**2)):.2f} °C")
print(np.all(np.abs(A.T @ r) < 1e-8))
