import numpy as np

H, N = 0.02, 100
acc = lambda x, v: -100 * x - 2 * v - 1000 * x**3
x, v, mesures = np.array([0.10, 0.15, 0.20]), np.zeros(3), []
for k in range(N * 100 + 1):  # vraie loi, pas très fin
    if k % 100 == 0:
        mesures.append(x)
    v = v + H / 100 * acc(x, v)
    x = x + H / 100 * v
bruit = 0.002 * np.random.default_rng(2026).normal(size=(3, N + 1))
bruit[:, 0] = 0  # départ fixé par une butée
mesures = np.array(mesures).T + bruit

t = np.arange(-6, 7) * H  # 13 points, polynôme de degré 4
valeur, pente, courbure = np.linalg.pinv(np.vander(t, 5, increasing=True))[:3]
glisse = lambda poids: np.concatenate([np.correlate(m, poids, "valid") for m in mesures])
x, v, a = glisse(valeur), glisse(pente), 2 * glisse(courbure)

noms = ["1", "x", "v", "x²", "x·v", "v²", "x³", "x²·v", "x·v²", "v³"]
colonnes = np.stack([x**0, x, v, x**2, x * v, v**2, x**3, x**2 * v, x * v**2, v**3], 1)
taille = np.sqrt(np.mean(colonnes**2, 0))
garde = np.ones(10, bool)
for tour in range(10):
    c = np.zeros(10)
    c[garde] = np.linalg.lstsq(colonnes[:, garde] / taille[garde], a)[0]
    print(f"tour {tour + 1} : {garde.sum()} termes")
    if np.all(np.abs(c[garde]) >= 0.3):
        break
    garde = np.abs(c) >= 0.3  # seuil, en m/s²
for j in np.flatnonzero(garde):
    print(f"{noms[j]:3} {c[j] / taille[j]:7.0f}   contribution {abs(c[j]):.1f} m/s²")
