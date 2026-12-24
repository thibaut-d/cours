import numpy as np

def f(u):  # modele de Lorenz, rho = 28
    x, y, z = u
    return np.array([10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z])

def avance(u, h=0.01):  # un pas de RK4
    a = f(u); b = f(u + h / 2 * a); c = f(u + h / 2 * b); d = f(u + h * c)
    return u + h / 6 * (a + 2 * b + 2 * c + d)

depart = np.random.default_rng(2026).normal([[0], [0], [25]], 5, (3, 1001))
for i in range(1000):  # le debut, a jeter
    depart = avance(depart)
for d0 in (1e-4, 1e-6, 1e-8):
    u, v, t = depart, depart + [[d0], [0], [0]], np.zeros(1001)
    for i in range(1, 4001):
        u, v = avance(u), avance(v)
        t[(t == 0) & (((u - v) ** 2).sum(0) >= 25)] = i * 0.01
    print(f"{d0:.0e} : {np.median(t):.0f} ; {np.log(5 / d0) / 0.906:.0f}")
