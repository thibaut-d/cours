import numpy as np

for p in (0, -60, -96, -97):  # poussee de cote, cm/s2
    racines = np.roots([-2, 0, 50, p])  # -2 x^3 + 50 x + p = 0
    ligne = f"p = {p:4d} :"
    for x in sorted(racines[abs(racines.imag) < 1e-6].real):
        J = [[0, 1], [50 - 6 * x**2, -2]]  # c = 2 kg/s
        stable = max(np.linalg.eigvals(J).real) < 0
        ligne += f"  {x:z.2f} cm {'●' if stable else '○'}"
    print(ligne)
