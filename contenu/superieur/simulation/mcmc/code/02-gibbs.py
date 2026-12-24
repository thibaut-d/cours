import numpy as np

t = np.arange(6)
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])
grille = np.linspace(2, 40, 3801)
e = np.exp(-t / grille[:, None])

def tirer_dehors(tau, rng):
    b = 1 - np.exp(-t / tau)
    precision = 1 + np.sum(b**2) / 0.2**2
    centre = (5 + np.sum(b * (y - 20 * (1 - b))) / 0.2**2) / precision
    return centre + rng.normal() / precision**0.5

def tirer_tau(dehors, rng):
    S = np.sum((y - dehors - (20 - dehors) * e)**2, axis=1)
    F = np.cumsum(np.exp(-(S - S.min()) / (2 * 0.2**2)))
    return grille[np.searchsorted(F, rng.random() * F[-1])]

rng = np.random.default_rng(2026)
tau, chaine = 14.0, []
for _ in range(20_000):
    dehors = tirer_dehors(tau, rng)
    tau = tirer_tau(dehors, rng)
    chaine.append((tau, dehors))
moy, ect = np.mean(chaine[500:], axis=0), np.std(chaine[500:], axis=0)
print(f"tau {moy[0]:.1f} h ({ect[0]:.2f})   dehors {moy[1]:.1f} °C ({ect[1]:.2f})")
