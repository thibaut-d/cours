import numpy as np

def residu(x, b):  # b - A x ; une rangée de zéros tient le bord
    r = np.zeros_like(x)
    r[1:-1, 1:-1] = (b - 4 * x)[1:-1, 1:-1] + (
        x[:-2, 1:-1] + x[2:, 1:-1] + x[1:-1, :-2] + x[1:-1, 2:])
    return r

def lisser(x, b):  # deux passes de Jacobi amorti, w = 4/5
    for _ in range(2):
        x = x + 4 / 5 * residu(x, b) / 4
    return x

def descendre(r):  # partage les watts, un axe à la fois
    g = np.zeros((len(r) // 2 + 1, r.shape[1]))
    g[1:-1] = r[2:-2:2] + (r[1:-3:2] + r[3:-1:2]) / 2
    return g.T

def monter(e):  # interpolation linéaire, un axe à la fois
    f = np.zeros((2 * len(e) - 1, e.shape[1]))
    f[::2] = e
    f[1::2] = (e[:-1] + e[1:]) / 2
    return f.T

def cycle(x, b):
    if len(b) == 3:  # un seul point : 4 x = b
        return b / 4
    x = lisser(x, b)
    r = descendre(descendre(residu(x, b)))
    e = cycle(np.zeros_like(r), r)
    x = x + monter(monter(e))
    return lisser(x, b)

if __name__ == "__main__":
    for cote in 16, 32, 64, 128, 256:  # intervalles par côté
        b = np.zeros((cote + 1, cote + 1))
        b[1:cote // 2, 1:cote // 2] = 1  # W, un quart chauffé
        x, tailles = 0 * b, [np.linalg.norm(b)]
        for _ in range(8):
            x = cycle(x, b)
            tailles.append(np.linalg.norm(residu(x, b)))
        moyen = (tailles[8] / tailles[0]) ** (1 / 8)
        print(f"n = {(cote - 1) ** 2:6d}   {moyen:.2f}")
