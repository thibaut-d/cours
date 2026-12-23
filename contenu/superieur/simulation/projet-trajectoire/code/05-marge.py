import numpy as np
def f(u, k=0.01326):
    v = np.hypot(u[2], u[3])
    return np.array([v / v, u[3], -k * v * u[2], -9.81 - k * v * u[3]]) / u[2]

def vol(angle, v0):
    a = np.radians(angle)
    u, r = np.array([0 * a, 0 * a + 0.11, v0 * np.cos(a), v0 * np.sin(a)]), []
    for h in [9.15 / 50] * 50 + [10.85 / 50] * 50:
        a = f(u)
        b = f(u + h / 2 * a)
        c = f(u + h / 2 * b)
        u = u + h / 6 * (a + 2 * b + 2 * c + f(u + h * c))
        r.append(u)
    return r[49][1], r[99][1], r[99][0]
for angle, v0 in ((20.5, 21.5), (17.35, 25)):
    alea = np.random.default_rng(2026)
    m, b, t = vol(alea.normal(angle, 1, 100000), alea.normal(v0, 0.5, 100000))
    bon = (m >= 2.11) & (b >= 0.11) & (b <= 2.33) & (t <= 1.2)
    print(f"{m.std():.3f} m   {b.std():.3f} m   {t.std():.3f} s   {100 * bon.mean():.0f} %")
