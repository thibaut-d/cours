import numpy as np

tau, g, y0, T, M = 10, 0.2, 15, 10, 20_000
hasard = np.random.default_rng(2027)
fins = np.sqrt(T / 64) * hasard.standard_normal((M, 64))
exact = y0 * np.exp(-(1 / tau + g**2 / 2) * T + g * fins.sum(axis=1))

print("  h (h)  |EM - y|  |Mil - y|   EM - y")
for n in (4, 8, 16, 32, 64):
    h = T / n
    dW = fins.reshape(M, n, -1).sum(axis=2)
    em = np.full(M, float(y0))
    mil = em.copy()
    for k in range(n):
        d = dW[:, k]
        em += -em / tau * h + g * em * d
        mil += -mil / tau * h + g * mil * d + g**2 / 2 * mil * (d**2 - h)
    forts = [np.mean(abs(x - exact)) for x in (em, mil)]
    faible = np.mean(em - exact)
    print(f"{h:7g} {forts[0]:9.3f} {forts[1]:10.3f} {faible:8.3f}")
