import numpy as np

R = 100
def prof(d2):
    return 4 * (1 - d2 / R**2)

x = np.arange(-R, R) + 0.5
x, y = np.meshgrid(x, x)
d2 = (x**2 + y**2)[x**2 + y**2 < R**2]
print(f"{d2.size} m², {np.sum(prof(d2)):.0f} m³")

dr, dt = 1, 2 * np.pi / 360
r = np.arange(R) + 0.5
print(f"{360 * np.sum(r * dr * dt):.0f} m², {360 * np.sum(prof(r**2) * r * dr * dt):.0f} m³")
print(f"{360 * np.sum(prof(r**2) * dr * dt):.0f}")
