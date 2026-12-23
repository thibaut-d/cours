import numpy as np

f = lambda t: 600 * np.exp(-t / 10)  # W, t en heures
exact = 6000 * (1 - np.exp(-1))  # Wh

avant = None
for n in (2, 4, 8, 16):
    h = 10 / n
    t = np.linspace(0, 10, n + 1)
    trap = h * (np.sum(f(t)) - (f(0) + f(10)) / 2) - exact
    milieu = h * np.sum(f(t[:-1] + h / 2)) - exact
    rapport = f"  / {avant / trap:.1f}" if avant else ""
    print(f"h = {h:5.3f} h : {trap:6.2f} {milieu:7.2f} Wh{rapport}")
    avant = trap
