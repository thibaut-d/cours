import numpy as np

f = lambda t: 5 + 15 * np.exp(-t / 10)  # °C, t en heures
x = np.linspace(0, 10, 10001)

avant = None
for h in (5, 2.5, 1.25, 0.625):
    t = np.arange(0, 10 + h, h)  # relevés
    e = np.max(np.abs(np.interp(x, t, f(t)) - f(x)))
    borne = h**2 / 8 * 0.15
    rapport = f"  / {avant / e:.1f}" if avant else ""
    print(f"h = {h:5.3f} h : {e:.4f} <= {borne:.4f} °C{rapport}")
    avant = e
