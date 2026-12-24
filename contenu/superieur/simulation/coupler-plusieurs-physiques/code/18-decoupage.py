import numpy as np
from scipy.linalg import expm

EAU = np.array([[-0.72, 0], [0, 0]])  # par minute
CONTACT = np.array([[-2.4, 2.4], [0.6, -0.6]])
fin = np.array([50.0, 50.0])  # equilibre
vrai = fin - expm(5 * (EAU + CONTACT)) @ fin
for h in (1, 0.5, 0.25, 0.125):  # minutes
    a, b, demi = (expm(m) for m in (h * EAU, h * CONTACT, h / 2 * EAU))
    ecarts = []
    for pas in (b @ a, demi @ b @ demi):
        u = np.zeros(2)
        for n in range(round(5 / h)):
            u = fin + pas @ (u - fin)
        ecarts.append(max(abs(u - vrai)))
    print(f"{h:6}{ecarts[0]:8.3f}{ecarts[1]:8.3f}")
