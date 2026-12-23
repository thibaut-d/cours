import numpy as np

def simpson(f, a, b, n):  # n pair
    y = f(np.linspace(a, b, n + 1))
    poids = np.ones(n + 1)
    poids[1:-1:2] = 4
    poids[2:-1:2] = 2
    return (b - a) / n / 3 * np.sum(poids * y)

f = lambda t: 600 * np.exp(-t / 10)  # W, t en heures
exact = 6000 * (1 - np.exp(-1))  # Wh

avant = None
for n in (2, 4, 8, 16):
    e = simpson(f, 0, 10, n) - exact
    rapport = f"  / {avant / e:.1f}" if avant else ""
    print(f"n = {n:2d} : {e:.6f} Wh{rapport}")
    avant = e
print(f"t^3 : {simpson(lambda t: t**3, 0, 10, 2):.1f}")
