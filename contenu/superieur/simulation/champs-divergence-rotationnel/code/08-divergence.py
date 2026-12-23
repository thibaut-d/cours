import numpy as np

def vent(x, y):
    return (x**2 - 4 * y**2) / 1000, x * y / 500 + 2.5

def flux(x0, y0, c, n=1000):
    s = (np.arange(n) + 0.5) * c / n
    est = vent(x0 + c, y0 + s)[0].mean() * c
    ouest = -vent(x0, y0 + s)[0].mean() * c
    nord = vent(x0 + s, y0 + c)[1].mean() * c
    sud = -vent(x0 + s, y0)[1].mean() * c
    return est + ouest + nord + sud

for c in [40, 20, 10, 2]:
    f = flux(-50, 25, c)
    print(f"{c:2d} m : {f:7.2f} m²/s, {f / c**2:.3f} 1/s")
