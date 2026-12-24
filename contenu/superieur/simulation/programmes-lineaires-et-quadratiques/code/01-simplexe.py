import numpy as np

#              x  y  z  g1 g2      g1, g2 : heures libres
A = np.array([[2, 3, 1, 1, 0],   # scie, h par pièce
              [4, 2, 4, 0, 1]])  # cabine
b, c = np.array([60, 80]), np.array([90, 115, 105, 0, 0])
noms, base = ["x", "y", "z", "g1", "g2"], [3, 4]

while True:
    B = A[:, base]
    plan = np.linalg.solve(B, b)
    mu = np.linalg.solve(B.T, c[base])      # prix des heures, €/h
    net = c - mu @ A                        # gain moins prix des heures
    print(" ; ".join(f"{noms[j]} = {v:z.0f}" for j, v in zip(base, plan)))
    print(f"   {c[base] @ plan:.0f} €, mu = {mu[0]:z.2f} ; {mu[1]:z.2f} €/h, net =", *[f"{v:z.2f}" for v in net[:3]])
    entre = np.argmax(net)
    if net[entre] < 1e-9:
        break
    d = np.linalg.solve(B, A[:, entre])     # ce qu'une pièce de plus retire
    limite = [p / q if q > 1e-9 else np.inf for p, q in zip(plan, d)]
    base[np.argmin(limite)] = entre
