import numpy as np

for c in (2, 25):  # frottement, en kg/s
    for x in (-5, 0, 5):  # equilibres, en cm
        J = np.array([[0, 1], [50 - 6 * x**2, -c]])
        val = np.linalg.eigvals(J).astype(complex)
        val = sorted(val, key=lambda z: (z.real, z.imag))
        haut = max(z.real for z in val)
        signe = "> 0" if haut > 1e-9 else "< 0" if haut < -1e-9 else "= 0 ?"
        texte = ", ".join(f"{z.real:.2f} {z.imag:+.2f}i" for z in val)
        print(f"c = {c:2d}, x = {x:2d} : {texte} ; max {signe}")
