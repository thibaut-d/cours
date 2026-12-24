import numpy as np

t = np.arange(6)
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])
u = np.array([0.86, 0.99])  # une unité par paramètre : heures, °C

def V_et_force(x):
    tau, dehors = x
    if not 2 < tau < 40:
        return np.inf, np.zeros(2)
    e = np.exp(-t / tau)
    r = (y - dehors - (20 - dehors) * e) / 0.2**2
    force = [np.sum(r * (20 - dehors) * e * t / tau**2), np.sum(r * (1 - e)) - (dehors - 5)]
    return np.sum(r**2) * 0.2**2 / 2 + (dehors - 5)**2 / 2, np.array(force) * u

rng, h = np.random.default_rng(2026), 0.25
x, chaine, oui = np.array([14.0, 5.0]), [], 0
V, force = V_et_force(x)
for _ in range(5000):
    p = rng.normal(size=2)
    H, x2, F2 = V + p @ p / 2, x, force
    for _ in range(12):
        p = p + h / 2 * F2
        x2 = x2 + h * p * u
        V2, F2 = V_et_force(x2)
        p = p + h / 2 * F2
    if np.log(1 - rng.random()) < H - (V2 + p @ p / 2):
        x, V, force, oui = x2, V2, F2, oui + 1
    chaine.append(x)
moy, ect = np.mean(chaine[500:], axis=0), np.std(chaine[500:], axis=0)
print(f"tau {moy[0]:.1f} h ({ect[0]:.2f})   dehors {moy[1]:.1f} °C ({ect[1]:.2f})   oui {oui / 50:.0f} %")
