import numpy as np

def f(u):  # position (cm), vitesse (cm/s) ; lame penchee : + 20
    x, v = u
    return np.array([v, 50 * x - 2 * x**3 - 2 * v + 20])

def J(u):  # jacobienne de f
    return np.array([[0, 1], [50 - 6 * u[0] ** 2, -2]])

for x0 in (-6, -1, 2, 4):
    u = np.array([x0, 0.0])
    for n in range(1, 30):
        pas = np.linalg.solve(J(u), -f(u))
        u = u + pas
        if np.hypot(*pas) < 1e-9:
            break
    ok = np.allclose(f(u), 0, atol=1e-6)
    print(f"{x0:2d} cm -> x = {u[0]:5.2f} cm, f(u) = 0 : {ok}")
