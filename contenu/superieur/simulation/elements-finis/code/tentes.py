import numpy as np

lam, p, L = 1.6, 1280, 0.20            # W/(m·K), W/m³, m

def dalle(n):                          # n segments, faces à 0 °C
    h = L / n
    K, b = np.zeros((n + 1, n + 1)), np.zeros(n + 1)
    for s in range(n):                 # un segment à la fois
        K[s:s+2, s:s+2] += lam / h * np.array([[1, -1], [-1, 1]])
        b[s:s+2] += p * h / 2
    U = np.zeros(n + 1)
    U[1:-1] = np.linalg.solve(K[1:-1, 1:-1], b[1:-1])
    return U, U @ K @ U                # valeurs, énergie

print(dalle(4)[0].round(2) + 0.0, "°C")
exacte = p**2 * L**3 / (12 * lam)
for n in 4, 8, 16:
    erreur = np.sqrt(1 - dalle(n)[1] / exacte)
    print(f"n = {n:2d}   {100 * erreur:.2f} %")
