import numpy as np

def cout(p):
    if min(p) <= 0: return np.inf  # longueur impossible
    return 100*p[0]*p[1] + 200/p[0] + 400/p[1]

def gradient(p):
    return np.array([100*p[1] - 200/p[0]**2, 100*p[0] - 400/p[1]**2])

for depart in ([2.0, 2.0], [3.0, 3.0], [0.5, 3.0]):
    p, tours, essais = np.array(depart), 0, 0
    while np.linalg.norm(gradient(p)) > 0.1 and tours < 1000:
        g, alpha = gradient(p), 0.02
        while cout(p - alpha*g) > cout(p) - 0.1 * alpha * (g @ g):
            alpha, essais = alpha / 2, essais + 1
        p, tours, essais = p - alpha*g, tours + 1, essais + 1
        if tours == 1: print(depart, "alpha =", alpha, "m²/€", p.round(3), "m")
    print("  ", tours, essais, p.round(3), "m", round(cout(p), 2), "€")
