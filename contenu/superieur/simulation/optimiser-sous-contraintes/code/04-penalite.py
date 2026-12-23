import numpy as np

H, a = np.diag([70, 280]), np.array([6.25, 12.5])   # T2 = 8.75 + a @ p
def manque(p): return 18 - 8.75 - a @ p

for w in (1, 10, 100, 1000):                         # poids, en c/°C²
    K = H + 2*w*np.outer(a, a)                       # hessienne du coût pénalisé
    but = np.linalg.solve(K, 2*w*9.25*a)
    petit, grand = np.linalg.eigvalsh(K)
    p, tours = np.zeros(2), 0
    while np.linalg.norm(p - but) > 0.001:           # à 1 W près
        pente = H @ p - 2*w*max(0, manque(p))*a
        p, tours = p - 2/(petit + grand)*pente, tours + 1
    print(f"w = {w:4d} : T2 = {18 - manque(but):.3f} °C, 2w·manque = {2*w*manque(but):.2f} c/°C,",
          f"kappa = {grand/petit:.1f}, {tours} tours")
