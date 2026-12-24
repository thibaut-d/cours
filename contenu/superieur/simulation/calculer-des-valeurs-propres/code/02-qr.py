import numpy as np

def tours_qr(n, decaler, tol=1e-10):
    A = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1)
    m, tours = n, 0
    while m > 1:
        if abs(A[m - 1, m - 2]) < tol:  # valeur trouvée
            m -= 1
            continue
        B, d = A[:m, :m], 0.0
        if decaler:  # valeur propre du coin 2 × 2
            h, b = (B[-2, -2] - B[-1, -1]) / 2, B[-1, -2]
            d = B[-1, -1] - b * b / (h + (1 if h >= 0 else -1) * np.hypot(h, b))
        Q, R = np.linalg.qr(B - d * np.eye(m))
        A[:m, :m] = R @ Q + d * np.eye(m)
        tours += 1
    exact = 2 - 2 * np.cos(np.arange(1, n + 1) * np.pi / (n + 1))
    return tours, abs(np.sort(np.diag(A)) - exact).max() < 1e-9

for n in (5, 10, 20):
    print(n, *tours_qr(n, False), *tours_qr(n, True))
