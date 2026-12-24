import numpy as np
from piece import fabriquer

METAL = 0.046  # atténuation de l’aluminium, par mm
FINS = (np.arange(200) - 99.5) / 5  # 5 rayons par case de 1 mm


def angles(N):
    return np.arange(N) * np.pi / N


def ombres(P, N, decale=0):  # part des photons qui passe
    part = np.zeros((len(P), N, 40))
    for i, phi in enumerate(angles(N)):
        y = np.zeros((len(P), 200))
        for a, b, p, q, w, v in P.transpose(1, 2, 0)[:, :, :, None]:
            d = FINS + decale - a * np.cos(phi) - b * np.sin(phi)
            g = (p * np.cos(phi - w))**2 + (q * np.sin(phi - w))**2
            y += v * 2 * p * q * np.sqrt(np.maximum(g - d * d, 0)) / g
        part[:, i] = np.exp(-METAL * y).reshape(-1, 40, 5).mean(2)
    return part


def compter(part, dose, rng):  # photons comptés, puis logarithme
    I0 = dose / part.shape[1]  # photons envoyés, par case et par angle
    I = rng.poisson(np.round(I0 * part, 6))
    return -np.log(np.maximum(I, 1) / I0)


if __name__ == "__main__":
    rng = np.random.default_rng([2026, 0])
    part = ombres(fabriquer(rng, 3, (1, 1))[:1], 12)
    y, p = compter(part, 16000, rng)[0, 0], part[0, 0]
    print("case   part   y vrai  y mesuré")
    for k in range(4, 37, 8):
        print(f"{k:4d}  {p[k]:.3f}  {-np.log(p[k]):z7.3f}  {y[k]:z7.3f}")
