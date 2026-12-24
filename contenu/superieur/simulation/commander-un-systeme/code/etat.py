import numpy as np

c = 0.72 / 1.34
A = np.array([[-8.64, 7.2], [c, -c]])  # par heure : air, mur
B = np.array([0.036, 0.0])             # °C par heure pour 1 W
H = np.array([1.0, 0.0])               # on lit l’air
print("A :", np.sort(np.linalg.eigvals(A)).round(3), "1/h")
print("[B AB] :", np.linalg.matrix_rank(np.column_stack([B, A @ B])))

def placer(p1, p2):
    somme, produit = -np.trace(A), np.linalg.det(A)
    ka = (p1 + p2 - somme) / B[0]
    return np.array([ka, (p1 * p2 - produit) / (B[0] * c) - ka])

K = placer(9, 1)
F = A - np.outer(B, K)
N = -1 / (H @ np.linalg.solve(F, B))
print(f"K : {K[0]:.0f}, {K[1]:.0f} W/°C ; N : {N:.0f} W/°C")
print("A - BK :", np.sort(np.linalg.eigvals(F)).round(3), "1/h")
