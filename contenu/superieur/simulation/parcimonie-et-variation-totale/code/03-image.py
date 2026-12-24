import numpy as np

n, rho, gamma, r = 32, 0.3, 0.05, np.random.default_rng([2026, 80])
image = np.full((n, n), 2.0)
image[5:20, 4:17], image[9:14, 8:13], image[14:27, 21:28] = 8, 5, 6
d = np.diff(np.eye(n), axis=0)
D = np.vstack([np.kron(np.eye(n), d), np.kron(d, np.eye(n))])
masques = r.choice([-1, 1], (256, n * n)) / n
paires = np.repeat(np.eye(16), 2, axis=1)
blocs = np.kron(paires, paires) / 2  # carrés de 2 × 2 pixels
for nom, A in (("masques", masques), ("blocs", blocs)):
    y = A @ image.ravel() + 0.1 * r.normal(size=256)
    K = np.linalg.inv(A.T @ A + rho * D.T @ D)
    z = u = np.zeros(len(D))
    for tour in range(100):
        x = K @ (A.T @ y + rho * D.T @ (z - u))
        v = D @ x + u
        z = np.sign(v) * np.maximum(abs(v) - gamma / rho, 0)
        u = v - z
    print(f"{nom:8}{np.sqrt(np.mean((x - image.ravel())**2)):.2f}   {np.sqrt(np.mean((y - A @ x)**2)):.2f}")
