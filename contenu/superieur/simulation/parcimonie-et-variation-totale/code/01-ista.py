import numpy as np

r = np.random.default_rng([2026, 80])
A = r.choice([-1, 1], (12, 24))  # 12 pesées, 24 pièces
vrai = np.zeros(24)
vrai[[4, 16]] = 3, -2  # g : pièces n° 5 et n° 17
y = np.round(A @ vrai + 0.1 * r.normal(size=12), 1)
gamma, alpha = 2, 1 / np.linalg.eigvalsh(A.T @ A)[-1]
x = np.zeros(24)
for tour in range(1, 1001):
    v = x + alpha * A.T @ (y - A @ x)
    x = np.sign(v) * np.maximum(abs(v) - alpha * gamma, 0)
    if tour in (1, 10, 100, 1000):
        e = y - A @ x
        nu = e * min(1, gamma / abs(A.T @ e).max())
        total, plancher = e @ e / 2 + gamma * abs(x).sum(), (y @ y - (y - nu) @ (y - nu)) / 2
        print(f"{tour:4}   {total:6.2f} ≥ {plancher:5.2f} g²")
s = abs(x) > 0.005
for j, a, b in zip(np.flatnonzero(s) + 1, x[s], np.linalg.lstsq(A[:, s], y)[0]):
    print(f"n° {j:2}  {a:z5.2f}  {b:z5.2f} g")
