import numpy as np

H = 0.02  # s

def aller(f, theta, u, n):
    etats, etapes = [u], []
    for k in range(n):
        p, somme, pas = 0, 0, []
        for a, w in ((0, 1), (H / 2, 2), (H / 2, 2), (H, 1)):
            pas.append(u + a * p)
            p = f(theta, pas[-1])
            somme = somme + w * p
        u = u + H / 6 * somme
        etats.append(u)
        etapes.append(pas)
    return np.array(etats), etapes

def retour(f_adjoint, theta, etapes, dL):
    mu, g = 0, 0
    for k in range(len(etapes), 0, -1):
        mu = fin = mu + dL[k]
        s = 0
        for e, a, w in zip(etapes[k - 1][::-1], (H, H / 2, H / 2, 0), (1, 2, 2, 1)):
            du, dtheta = f_adjoint(theta, e, w * H / 6 * fin + s)
            mu, g, s = mu + du, g + dtheta, a * du
    return g

if __name__ == "__main__":
    ressort = lambda _, u: np.array([u[1], -100 * u[0] - 2 * u[1]])
    x = aller(ressort, 0, np.array([0.2, 0.0]), 100)[0][-1, 0]
    w = 99**0.5
    exact = 0.2 * np.exp(-2) * (np.cos(2 * w) + np.sin(2 * w) / w)
    print(f"x à 2 s : {1000 * x:.2f} mm, exact {1000 * exact:.2f} mm")
