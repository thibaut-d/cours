import numpy as np
from bilan import bilan

def erreurs(rng, h, pente=1, n=100_000):  # µm : résultat moins vrai diamètre
    def lu(D, flanc, temp, forme):  # diamètre vu, à l’échelle d’une pièce à 300 mm
        Z = 300 + rng.uniform(-h, h, forme)
        a2 = np.sum(np.radians(rng.uniform(-pente, pente, (2, *forme))) ** 2, axis=0)
        D = D * (1 + 11.5e-6 * temp)
        return D * (1 - a2 / 4) * 300 / Z + 0.063 * flanc + rng.normal(0, 1e-4, forme)
    u = rng.uniform
    bague = lu(rng.normal(19.996, 0.001, n), u(0, 0.1, n), u(-5, 5, n), (10, n))
    piece = lu(20, u(0, 0.1, n), u(-5, 5, n), (n,))
    return 1000 * (piece * 19.996 / bague.mean(axis=0) - 20)

if __name__ == "__main__":
    for h, pente in ((0.5, 1), (0.05, 0.1)):
        U = 2 * np.linalg.norm(list(bilan(h, pente).values()))
        e = erreurs(np.random.default_rng(2026), h, pente)
        print(f"± {h:4} mm   u = {e.std():5.2f} µm   à ± U : {100 * np.mean(abs(e) < U):.1f} %   "
              f"au-delà de 50 µm : {100 * np.mean(abs(e) > 50):.1f} %")
