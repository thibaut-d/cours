import numpy as np

t = np.arange(6)  # heures
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])  # °C

def ln_f(tau):
    if not 2 < tau < 40:
        return -np.inf
    return -np.sum((y - 5 - 15 * np.exp(-t / tau))**2) / (2 * 0.2**2)

rng = np.random.default_rng(2026)
tau, L, chaine, oui = 14.0, ln_f(14.0), [], 0
for _ in range(20_000):
    essai = tau + 0.6 * rng.normal()
    L_essai = ln_f(essai)
    if np.log(1 - rng.random()) < L_essai - L:
        tau, L, oui = essai, L_essai, oui + 1
    chaine.append(tau)  # un refus se note aussi
c = np.array(chaine[500:])
print(f"{c.mean():.1f} h  écart type {c.std():.2f} h  oui {100 * oui / 20_000:.0f} %")
