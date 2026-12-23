import numpy as np
G, h = 4 * np.pi**2, 0.05  # an
m = np.array([1, 0.001, 0.0003])

def accelerer(r, reaction):
    d = r[None] - r[:, None]  # d[i, j] : de i vers j
    cube = ((d**2).sum(2) + np.eye(3)) ** 1.5
    a = G * (d * (m / cube)[:, :, None]).sum(1)
    return a if reaction else a * [[0], [1], [1]]

for reaction in (True, False):
    r = np.array([[0, 0], [5.2, 0], [9.5, 0]])
    v = np.array([[0, 0], [0, (G / 5.2) ** 0.5], [0, (G / 9.5) ** 0.5]])
    v, a = v - m @ v / m.sum(), accelerer(r, reaction)
    for n in range(20000):
        v += h / 2 * a
        r += h * v
        a = accelerer(r, reaction)
        v += h / 2 * a
    print(f"{reaction!s:5s} : {1000 * np.hypot(*(m @ v)):.4f}  {np.hypot(*r[0]):.2f} ua")
