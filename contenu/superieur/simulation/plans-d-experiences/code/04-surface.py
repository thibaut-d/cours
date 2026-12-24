import numpy as np

z1 = np.array([-1, 1, -1, 1, -1.4, 1.4, 0, 0, 0, 0, 0])  # (T - centre) / 2 °C
z2 = np.array([-1, -1, 1, 1, 0, 0, -1.4, 1.4, 0, 0, 0])  # (t - centre) / 20 min
A = np.column_stack([np.ones(11), z1, z2, z1 * z2, z1**2, z2**2])
essais = {
    (22, 120): [91, 113, 120, 91, 108, 103, 100, 107, 120, 120, 121],
    (22, 90): [60, 90, 100, 120, 71, 106, 72, 119, 101, 95, 101],
    (30, 90): [87, 60, 76, 49, 93, 49, 75, 55, 69, 64, 69],
}
for (T, t), h in essais.items():
    m, g1, g2, c12, c11, c22 = np.linalg.lstsq(A, np.array(h), rcond=None)[0]
    H = np.array([[2 * c11, c12], [c12, 2 * c22]])
    z = np.linalg.solve(H, [-g1, -g2])  # gradient nul
    prevu = m + (g1 * z[0] + g2 * z[1]) / 2
    print(T, t, "λ", np.round(np.linalg.eigvalsh(H), 1), "z", np.round(z, 2), end="   ")
    print(f"{T + 2 * z[0]:.1f} °C  {t + 20 * z[1]:.0f} min  {prevu:.1f} mm")
