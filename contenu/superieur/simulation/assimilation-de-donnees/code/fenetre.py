import numpy as np
from scipy.optimize import minimize
from lorenz import avance, f, jumeaux

def At(u, mu):  # transposee de la jacobienne de f, fois mu
    x, y, z = u
    a, b, c = mu
    return np.array([-10 * a + (28 - z) * b + y * c, 10 * a - b + x * c, -x * b - 8 / 3 * c])

def recule(u, mu, h=0.01):  # adjoint d'un pas de RK4 parti de u
    b = u + h / 2 * f(u); c = u + h / 2 * f(b); d = u + h * f(c)
    md = At(d, h / 6 * mu); mc = At(c, h / 3 * mu + h * md)
    mb = At(b, h / 3 * mu + h / 2 * mc)
    return mu + At(u, h / 6 * mu + h / 2 * mb) + mb + mc + md

def cout(u, xb, m):  # J et son gradient ; B = 4 I, R = 1
    t = [u]
    for _ in range(10 * len(m)):
        t.append(avance(t[-1], 1))
    e, mu = np.array(t)[10::10, 0] - m, 0 * u
    for k in range(10 * len(m), 0, -1):
        mu = recule(t[k - 1], mu + (k % 10 == 0) * e[k // 10 - 1] * np.array([1, 0, 0]))
    return ((u - xb) ** 2).sum() / 8 + (e**2).sum() / 2, (u - xb) / 4 + mu

if __name__ == "__main__":
    v, m = jumeaux(1, 2026)
    v, m = v[:, :, 0], m[1:11, 0]
    xb = v[0] + np.random.default_rng(1).normal(0, 2, 3)
    u = xb + 1  # pas en xb, pour controler aussi le terme de B
    for i, d in enumerate(np.eye(3)):
        ecart = cout(u + 1e-4 * d, xb, m)[0] - cout(u - 1e-4 * d, xb, m)[0]
        print(f"{cout(u, xb, m)[1][i]:.2f} ; {ecart / 2e-4:.2f}")
    s = minimize(cout, xb, (xb, m), jac=True, method="L-BFGS-B")
    print(f"J : {cout(xb, xb, m)[0]:.1f} ; {s.fun:.1f} ; {cout(v[0], xb, m)[0]:.1f}")
    fin = lambda u: np.linalg.norm(avance(u, 100) - v[10])
    print(f"{fin(xb):.1f} ; {fin(s.x):.1f}")
