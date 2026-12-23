import numpy as np
from pas import simuler
from reseau import logement
from semaine import consigne, meteo

def semaines_payees(mur, air, Q, Td, k, t, h):  # un petit lot de tirages
    z = [logement(m, a) for m, a in zip(mur, air)]
    G, b, s = np.stack([g for g, _, _ in z]), np.stack([b for _, b, _ in z]), t > 0
    q = np.broadcast_to(Q[:, None, None], (len(t), len(Q), 3, 1))
    T, P = simuler(G, b, z[0][2], Td[..., None, None], consigne(t)[:, None], q, h)
    P = P[s].sum(axis=(2, 3)) * h / 3.6e6
    a, m = T[:, :, 0, 0], T[:, :, 2, 0]
    face = (a - (a - m) * 2 / 3)[s & (consigne(t)[:, 0, 0] == 20)].min(axis=0)
    return P.sum(axis=0), (P / k / (2.6 + 0.05 * Td[s])).sum(axis=0), face

def tirer(n, graine, moyenne, u):
    hasard = np.random.default_rng(graine)
    Q = hasard.uniform(100, 300, n)  # chaleur gratuite, W par pièce
    mur = hasard.normal(70, 4, n)  # W/K
    air = 102 + 0.074 * (Q - 200) + hasard.normal(0, 2, n) - mur
    ponts = hasard.uniform(2, 12, n)  # W/K
    k = hasard.normal(1, 0.1, n)  # qualité de la pompe
    return Q, mur, air, ponts, k, hasard.normal(moyenne, u, n)

def comparer(tirages, h, semaines=1, lent=0):
    t, Td = meteo(h, semaines, lent)
    lots = []
    for i in range(0, len(tirages[0]), 250):  # par lots, pour ménager la mémoire
        Q, mur, air, ponts, k, m = [x[i : i + 250] for x in tirages]
        suite = Td[:, None] + m, k, t, h
        lots.append(semaines_payees(mur, air, Q, *suite) + semaines_payees(1 / (1 / mur + 0.0875) + ponts, air, Q, *suite))
    return np.concatenate(lots, axis=1)  # avant, B, face, A, A et B, face isolée

if __name__ == "__main__":
    semaine = tirer(5000, [2026, 64, 2], 0, 2), 1800
    hiver = tirer(500, [2026, 64, 3], 6, 1), 7200, 26, 4
    for essai in (semaine, hiver):
        avant, B, f0, A, AB, fA = comparer(*essai)
        for x in (avant, A, B, AB, A - B):
            print("%6.0f %6.0f %6.0f kWh" % tuple(np.quantile(x, [0.025, 0.5, 0.975])))
        print(f"A < B : {100 * (A < B).mean():.0f} %   s : {(A - B).std():.0f} et {np.hypot(A.std(), B.std()):.0f} kWh")
        print(f"face > 14 °C : {100 * (f0 > 14).mean():.0f} % et {100 * (fA > 14).mean():.0f} %")
