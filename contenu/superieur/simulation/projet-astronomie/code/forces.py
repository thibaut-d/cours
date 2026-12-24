import numpy as np
from donnees import GM, V, X


def acc(x, gm=GM):
    d = x - x[:, None]  # d[i, j] : flèche du corps i au corps j
    r2 = (d * d).sum(2)
    np.fill_diagonal(r2, 1)
    return np.einsum("ijk,j,ij->ik", d, gm, r2**-1.5)


def verlet(x, v, a, h):  # 1 force par pas
    w = v + h / 2 * a
    x = x + h * w
    a = acc(x)
    return x, w + h / 2 * a, a


def rk4(x, v, a, h):  # 4 forces par pas
    v2 = v + h / 2 * a
    a2 = acc(x + h / 2 * v)
    v3 = v + h / 2 * a2
    a3 = acc(x + h / 2 * v2)
    v4 = v + h * a3
    a4 = acc(x + h * v3)
    x = x + h / 6 * (v + 2 * v2 + 2 * v3 + v4)
    return x, v + h / 6 * (a + 2 * a2 + 2 * a3 + a4), acc(x)


def ordre4(x, v, a, h):  # 5 forces par pas : cinq Verlet, un en arrière
    g = 1 / (4 - 4 ** (1 / 3))
    for part in (g, g, 1 - 4 * g, g, g):
        x, v, a = verlet(x, v, a, part * h)
    return x, v, a


FORCES = {verlet: 1, rk4: 4, ordre4: 5}


def avancer(methode, pas_par_an, ans, x=X, v=V):
    a = acc(x)
    for _ in range(round(pas_par_an * ans)):
        x, v, a = methode(x, v, a, 1 / pas_par_an)
    return x, v


def angle(x, y):  # degrés, vus du Soleil (corps 0)
    p, q = x[1:] - x[0], y[1:] - y[0]
    p = p / np.linalg.norm(p, axis=1)[:, None]
    q = q / np.linalg.norm(q, axis=1)[:, None]
    return np.degrees(2 * np.arcsin(np.linalg.norm(p - q, axis=1) / 2))


if __name__ == "__main__":
    juste, _ = avancer(ordre4, 2000, 1)
    for m in FORCES:
        e = [angle(avancer(m, n, 1)[0], juste)[0] for n in (100, 200, 400)]
        print(f"{m.__name__:7s}", " ".join(f"{u:8.4f}°" for u in e),
              f"  ÷ {e[0] / e[1]:4.1f}  ÷ {e[1] / e[2]:4.1f}")
