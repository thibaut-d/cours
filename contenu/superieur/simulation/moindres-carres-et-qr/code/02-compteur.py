import numpy as np

t = np.arange(100) / 10  # heures
bruit = np.random.default_rng(2026).normal(0, 0.2, 100)
y = np.round(5 + 15 * np.exp(-t / 10) + bruit, 1)  # °C

def courbes(t):
    A = np.column_stack([np.ones(100), t, t**2])
    Q, R = np.linalg.qr(A)
    normales = A @ np.linalg.solve(A.T @ A, A.T @ y)
    return normales, A @ np.linalg.solve(R, Q.T @ y), np.linalg.cond(A)

juste = courbes(t - t.mean())[1]
for debut in (0, 100, 5000):
    normales, qr, k = courbes(t + debut)
    ok = [np.max(np.abs(c - juste)) < 1e-6 for c in (normales, qr)]
    print(f"{debut:6d} h  10^{np.log10(k):.0f}  10^{2 * np.log10(k):.0f} ", *ok)
