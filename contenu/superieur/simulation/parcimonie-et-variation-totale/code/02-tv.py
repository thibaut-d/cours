import numpy as np

y = np.array([30, 15, 15, 17, 79, 74, 85, 78, 70, 79, 79, 81, 85, 78, 84, 75, 81, 10, 21, 28, 23, 64, 59, 56, 64, 62, 63, 67, 22, 16, 19, 16]) / 10
D, rho = np.diff(np.eye(32), axis=0), 1  # différences
K = np.linalg.inv(np.eye(32) + rho * D.T @ D)

def tv(gamma):
    z = u = np.zeros(31)
    for tour in range(3000):
        x = K @ (y + rho * D.T @ (z - u))
        v = D @ x + u
        z = np.sign(v) * np.maximum(abs(v) - gamma / rho, 0)
        u = v - z
    return x

for gamma in (0.3, 0.6, 0.9, 1.5, 3):
    x = tv(gamma)
    s, saut = np.cumsum(y - x)[:-1], abs(D @ x) > 0.01
    ok = np.allclose(s[saut], -gamma * np.sign((D @ x)[saut])) and abs(s).max() < gamma + 1e-6
    print(f"{gamma:.1f}   {np.sqrt(np.mean((y - x)**2)):.2f}   {saut.sum():2}   {x[10]:.2f}   {ok}")
