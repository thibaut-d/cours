import numpy as np

r, a = np.random.default_rng([2026, 81, 3]), np.arange(24)
def piece(c, v, n, forme):
    x = np.full((24, 24), 50.0)
    x[6:6 + n, c:c + 6] += (v - 50) * np.array(forme)
    return x
deux, un = [1, 1, 0, 0, 1, 1], [2 / 3] * 6
E = np.array([piece(r.integers(7, 12), r.uniform(200, 300), r.integers(8, 13), deux) for _ in range(1500)])
for s in (2, 3.5):
    B = np.exp(-(a[:, None] - a)**2 / (2 * s * s))
    B = B / B.sum(1, keepdims=True)
    y = r.poisson(B @ piece(9, 250, 10, un) @ B.T)
    q = ((B @ E @ B.T - y)**2).sum((1, 2)) / (2 * y.mean())
    z = np.average(E, axis=0, weights=np.exp(q.min() - q))  # z : la réponse apprise
    t = np.flatnonzero(np.ptp(z, axis=0) > 0.3 * np.ptp(z))
    sans = np.where((a >= t[0]) & (a <= t[-1]), z[:, t[0]:t[-1] + 1].mean(1, keepdims=True), z)
    avec_flou, sans_flou = B @ np.array([z, sans]) @ B.T
    ecarts = [((p - o)**2).sum() for p, o in ((avec_flou, sans_flou), (avec_flou, y), (sans_flou, y))]
    print(s, " ".join(f"{np.sqrt(e / y.mean()):5.1f}" for e in ecarts))
