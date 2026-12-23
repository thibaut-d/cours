import numpy as np

t = np.arange(41) / 2  # heures
bruit = np.random.default_rng([2026, 2]).normal(0, 0.2, 41)
y = np.round(20 - 15 * np.exp(-t / 10) + bruit, 1)  # °C

def modele(G, C):  # W/K et MJ/K ; 600 W depuis t = 0
    k, e = 600 / G, np.exp(-0.0036 * G * t / C)
    dC = -k * e * 0.0036 * G * t / C**2
    return 5 + k * (1 - e), np.column_stack([-k * (1 - e) / G - dC * C / G, dC])

q, lam = np.array([200.0, 1.0]), 1.0
for essai in range(1, 8):
    T, J = modele(*q)
    frein = np.sqrt(lam) * np.diag(np.linalg.norm(J, axis=0))
    d = np.linalg.lstsq(np.vstack([J, frein]), np.append(y - T, [0, 0]))[0]
    S, S2 = sum((y - T)**2), sum((y - modele(*(q + d))[0])**2)
    oui = S2 < S and min(q + d) > 0
    print(essai, f"{lam:7.4f}  G={q[0]+d[0]:6.1f}  C={q[1]+d[1]:.3f}", oui)
    q, lam = (q + d, lam / 10) if oui else (q, lam * 10)
