import numpy as np

f, Z0, p = 25.0, 300.0, 0.00345
zi = 1 / (1 / f - 1 / Z0)
K = np.array([[zi / p, 0, 1224], [0, zi / p, 1024], [0, 0, 1]])
T = np.array([[1, 0, 0, 0], [0, -1, 0, 0], [0, 0, -1, Z0], [0, 0, 0, 1]])
print(f"z' = {zi:.3f} mm, f_px = {zi / p:.1f} px")

for P in [(0, 0, 0), (30, 20, 0), (30, 20, 15)]:
    X, Y, Z, _ = T @ [*P, 1]
    u, v, w = K @ [X, Y, Z]
    u, v = u / w, v / w
    X1 = (u - 1224) * p * Z0 / zi
    print(P, f"-> u = {u:.1f}, v = {v:.1f} px -> {X1:.2f} mm")
