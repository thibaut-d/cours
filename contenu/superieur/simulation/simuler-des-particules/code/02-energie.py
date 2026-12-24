import numpy as np

n, L, coupure = 64, 12.0, 2.5
saut = 4 * (coupure**-12 - coupure**-6)

def forces(r):
    e = r[:, None] - r          # de j vers i
    e -= L * np.round(e / L)    # image la plus proche
    d2 = (e**2).sum(2) + 1e9 * np.eye(n)
    s = np.where(d2 < coupure**2, 1 / d2**3, 0)
    U = (4 * (s * s - s) - saut * (s > 0)).sum() / 2
    g = 24 * (2 * s * s - s) / d2
    return (g[..., None] * e).sum(1), U

print("    h  ecart  somme des v")
for h in (0.02, 0.01, 0.005, 0.0025):
    r = 1.5 * np.array([(i % 8, i // 8) for i in range(n)])
    v = np.random.default_rng(2026).uniform(-1.7, 1.7, (n, 2))
    v -= v.mean(0)
    f, U = forces(r)
    depart, ecart = U + (v**2).sum() / 2, 0
    for k in range(round(5 / h)):
        v += h / 2 * f
        r += h * v
        f, U = forces(r)
        v += h / 2 * f
        ecart = max(ecart, abs(U + (v**2).sum() / 2 - depart))
    print(f"{h:.4f} {ecart / n:.4f} {abs(v.sum(0)).max():.6f}")
