from itertools import product
import numpy as np

base = np.array([ligne[::-1] for ligne in product((-1, 1), repeat=4)])
derive = 0.6 * np.arange(16)  # mm gagnés d’un pain au suivant

def effet(x, h):
    return h[x == 1].mean() - h[x == -1].mean()

for i in range(4):
    print(f"x{i + 1}: {effet(base[:, i], derive):.1f} mm")
hasard = np.random.default_rng(2026)
faux = np.array([effet(base[:, 3], hasard.permutation(derive)) for _ in range(20_000)])
print(f"{abs(faux.mean()):.1f} mm   {faux.std():.1f} mm")
