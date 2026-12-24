import numpy as np

def f(u):  # modele de Lorenz, rho = 28
    x, y, z = u
    return np.array([10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z])

def avance(u, pas=10, h=0.01):  # RK4 ; 10 pas : 0,1 unite de temps
    for _ in range(pas):
        a = f(u); b = f(u + h / 2 * a); c = f(u + h / 2 * b); d = f(u + h * c)
        u = u + h / 6 * (a + 2 * b + 2 * c + d)
    return u

def jumeaux(essais, graine, nb=100):  # verites, et leurs mesures de x
    g = np.random.default_rng(graine)
    v = [avance(g.normal([[0], [0], [25]], 5, (3, essais)), 500)]
    for _ in range(nb):
        v.append(avance(v[-1]))
    return np.array(v), np.array(v)[:, 0] + g.normal(0, 1, (nb + 1, essais))

if __name__ == "__main__":
    v, m = jumeaux(400, 2026)
    u = v[0] + np.random.default_rng(1).normal(0, 1, v[0].shape)
    for k in range(51):
        if k % 10 == 0:
            print(f"{k / 10:.0f} : {np.median(np.linalg.norm(u - v[k], axis=0)):.1f}")
        u = avance(u)
