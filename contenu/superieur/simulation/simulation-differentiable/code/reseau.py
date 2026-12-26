import numpy as np

def reseau(t, v):
    h = np.tanh(np.outer(v, t[:6]) + t[6:12])
    return h @ t[12:18] + t[18], h

def f(t, u):
    x, v = u
    return np.array([v, -100 * x - 2 * v - reseau(t, v)[0]])

def f_adjoint(t, u, m):
    h = reseau(t, u[1])[1]
    z = -m[1][:, None] * t[12:18] * (1 - h * h)
    dt = [u[1] @ z, z.sum(0), -m[1] @ h, [-m[1].sum()]]
    return np.array([-100 * m[1], m[0] - 2 * m[1] + z @ t[:6]]), np.concatenate(dt)

if __name__ == "__main__":
    from solveur import aller, retour
    t, u, e = np.sin(np.arange(19.0)), np.array([[0.2], [0.0]]), 1e-5
    fin = lambda a: aller(f, a, u, 20)[0][-1, 0, 0]
    dL = np.zeros((21, 2, 1))
    dL[20, 0] = 1
    g = retour(f_adjoint, t, aller(f, t, u, 20)[1], dL)
    for i in (0, 6, 12, 18):
        d = np.eye(19)[i] * e
        print(f"réglage {i} : {1000 * g[i]:.3f}  {500 * (fin(t + d) - fin(t - d)) / e:.3f} mm")
