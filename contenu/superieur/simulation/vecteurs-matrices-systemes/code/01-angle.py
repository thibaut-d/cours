import numpy as np

u = np.array([4, 3])
v = np.array([5, 0])
p = u @ v
c = p / (np.linalg.norm(u) * np.linalg.norm(v))
print(f"{np.linalg.norm(u):.1f} m")
print(f"{p} m²")
print(f"{np.degrees(np.arccos(c)):.1f}°")
