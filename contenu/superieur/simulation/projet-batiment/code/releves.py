import numpy as np
from pas import simuler
from reseau import assembler
from semaine import consigne

def fabriquer(jours=8, h=600, N=20, graine=(2026, 64, 1)):
    hasard = np.random.default_rng(graine)
    t = np.arange(1, 144 * jours + 1) / 6
    lisse = lambda x: np.interp(t, 24 * np.arange(jours + 1), x)  # un nombre par jour
    Td = lisse(hasard.normal(3, 2.5, jours + 1)) + 3 * np.cos(np.pi * (t - 15) / 12)
    vent = lisse(hasard.uniform(0.6, 1.4, jours + 1))
    midi = np.maximum(0, np.cos(np.pi * (t % 24 - 12.5) / 8)) * (abs(t % 24 - 12.5) < 4)
    soleil = midi * np.repeat(hasard.uniform(0, 1, jours), 144)
    Q = 170 + soleil[:, None] * [350, 150, 350] - 20 * ((vent - 1) * (18.5 - Td))[:, None]
    liens, dehors, C = [(0, 22, 20), (22, 44, 20)], [], []
    for a, S in zip((0, 22, 44), (21, 19, 22)):  # surface du mur, m²
        liens += [(a, a + 1, 200), (a, a + 2, S / (1 / 8 + 0.1 / 1.6 / N))]
        liens += [(k, k + 1, 1.6 * S * N / 0.2) for k in range(a + 2, a + N + 1)]
        dehors += [(a, 30), (a + N + 1, S / (0.1 / 1.6 / N + 1 / 25))]
        C += [0.10, 1.34] + [0.4 * S / N] * N
    T, P = simuler(*assembler(liens, dehors, C), Td, consigne(t), Q[..., None], h, (0, 22, 44))
    air = T[5::6, [0, 22, 44], 0]
    face = air - (air - T[5::6, [2, 24, 46], 0]) / (1 + 0.5 / N)
    bruit = hasard.normal(0, 0.2, (2, 24 * jours, 3))
    heure = lambda x: x.reshape(24 * jours, 6, -1).mean(axis=1)
    return heure(Td)[:, 0].round(1), heure(P).round(), (air + bruit[0]).round(1), (face + bruit[1]).round(1)

if __name__ == "__main__":
    for k, ligne in enumerate(zip(*fabriquer())):
        if k in (30, 36, 42, 48):
            print(f"{k} h ", *ligne)
