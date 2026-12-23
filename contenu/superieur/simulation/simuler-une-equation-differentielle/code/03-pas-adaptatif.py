import numpy as np

def f(t, u):  # hauteur, vitesse ; sol elastique si y < 0
    y, v = u
    sol = 40000 / 0.43 * -y if y < 0 else 0
    return np.array([v, -9.81 - 0.01326 * abs(v) * v + sol])

for tol in (0.1, 0.01, 0.001):
    t, u, h, pas, refus = 0, np.array([2.0, 0.0]), 0.01, [], 0
    while 1.2 - t > 1e-12:
        h = min(h, 1.2 - t)
        a = f(t, u)
        b = f(t + h, u + h * a)
        E = h / 2 * max(abs(b - a))  # ecart entre Euler et Heun
        if E <= tol:
            t, u = t + h, u + h / 2 * (a + b)
            pas.append(1000 * h)
        else:
            refus += 1
        h *= min(4, max(0.2, 0.9 * np.sqrt(tol / E)))
    print(f"{tol} : {len(pas)} + {refus}, {min(pas):.2f} a {max(pas):.0f} ms, y = {u[0]:.4f} m")
