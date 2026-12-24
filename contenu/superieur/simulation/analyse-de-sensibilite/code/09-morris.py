import numpy as np

def facture(G, Td, Q, Tc, C):  # euros, avril
    return 0.144 * max(0, G * (Tc - Td) - Q)

bas = np.array([32, 11, 150, 19, 1.152])
haut = np.array([48, 17, 350, 21, 1.728])

def trajectoire(hasard):  # 6 simulations, 5 effets
    sens = hasard.choice([-1, 1], 5)
    v = np.where(sens > 0, 0, 1) + sens * hasard.integers(0, 2, 5) / 3  # niveaux 0, 1/3, 2/3, 1
    y, effets = facture(*(bas + v * (haut - bas))), np.zeros(5)
    for i in hasard.permutation(5):  # une seule entrée bouge
        v[i] += sens[i] * 2 / 3
        nouveau = facture(*(bas + v * (haut - bas)))
        effets[i], y = (nouveau - y) / (sens[i] * 2 / 3), nouveau
    return effets

for r, graine in ((10, 2026), (100, 2027)):
    hasard = np.random.default_rng(graine)
    e = np.array([trajectoire(hasard) for _ in range(r)])
    print(r * 6, "simulations")
    for nom, m, s in zip(["G", "T_d", "Q", "T_c", "C"], abs(e).mean(0), e.std(0, ddof=1)):
        print(f"  {nom:4} m* = {m:5.1f} €   s = {s:5.1f} €")
