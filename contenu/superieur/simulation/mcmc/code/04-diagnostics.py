import numpy as np

t = 0.4 * np.arange(1, 6)  # secondes
x = np.array([-8, -1, 5, -7, 4])  # cm

def ln_f(F):  # une fréquence par chaîne, en Hz
    S = np.sum((x - 10 * np.cos(2 * np.pi * F[:, None] * t))**2, axis=1)
    return np.where((F > 0) & (F < 2.5), -S / (2 * 2**2), -np.inf)

def diagnostics(c):  # c : une ligne par chaîne
    demi = c.reshape(2 * len(c), -1)  # chaque chaîne coupée en deux
    n, W, B = demi.shape[1], demi.var(axis=1, ddof=1).mean(), demi.mean(axis=1).var(ddof=1)
    V, e = (n - 1) / n * W + B, demi - demi.mean(axis=1, keepdims=True)
    rho = [1.0] + [1 - (W - np.sum(e[:, k:] * e[:, :-k]) / demi.size) / V for k in range(1, n)]
    paires = np.add(rho[::2], rho[1::2])
    fin = np.argmax(paires < 0) if (paires < 0).any() else len(paires)
    return (V / W)**0.5, demi.size / (2 * paires[:fin].sum() - 1)

for departs in ([1.4, 1.5, 1.6, 1.7], [0.9, 1.4, 1.5, 1.6]):
    rng, F, chaine = np.random.default_rng(2026), np.array(departs), []
    for _ in range(3000):
        essai = F + 0.05 * rng.normal(size=4)
        F = np.where(np.log(1 - rng.random(4)) < ln_f(essai) - ln_f(F), essai, F)
        chaine.append(F)
    c = np.array(chaine[1000:]).T
    R, ne = diagnostics(c)
    print(f"{c.mean():.2f} Hz   R {R:.2f}   n_e {float(f"{ne:.2g}"):.0f}   {100 * np.mean(c > 1.25):.0f} % en haut")
