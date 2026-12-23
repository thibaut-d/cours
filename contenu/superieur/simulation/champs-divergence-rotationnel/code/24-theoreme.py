import numpy as np

def vent(x, y):
    return (x**2 - 4 * y**2) / 1000, x * y / 500 + 2.5

n = 200
x = -100 + (np.arange(n) + 0.5) * 100 / n
y = -60 + (np.arange(n) + 0.5) * 120 / n
est = vent(0, y)[0].mean() * 120
ouest = -vent(-100, y)[0].mean() * 120
nord = vent(x, 60)[1].mean() * 100
sud = -vent(x, -60)[1].mean() * 100
print(f"{est:.0f} {ouest:.0f} {nord:.0f} {sud:.0f} m²/s")
print(f"{est + ouest + nord + sud:.0f} m²/s")

X, Y = np.meshgrid(x, y)
print(f"{np.sum(X / 250) * (100 / n) * (120 / n):.0f} m²/s")
