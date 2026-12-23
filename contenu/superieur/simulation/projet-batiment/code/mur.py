import numpy as np
from pas import simuler
from reseau import assembler
from semaine import consigne, meteo

def maille(N, isolant=0):  # béton coupé en N tranches ; isolant en K/W
    r, a = 1 / 160, 2 + N  # surface, puis nombre de nœuds par pièce
    d = r / N  # une tranche de béton, K/W
    liens, dehors = [(0, a, 20), (a, 2 * a, 20)], []
    for p in (0, a, 2 * a):
        liens += [(p, p + 1, 200), (p, p + 2, 1 / (r + d / 2))]
        liens += [(p + 1 + k, p + 2 + k, 1 / d) for k in range(1, N)]
        dehors += [(p, 30), (p + 1 + N, 1 / (d / 2 + isolant))]
    return assembler(liens, dehors, ([0.10, 1.34] + [8 / N] * N) * 3), (0, a, 2 * a)

if __name__ == "__main__":
    h = 600
    t, Td = meteo(h)
    jour = (t > 0) & (consigne(t)[:, 0, 0] == 20)
    for isolant in (0, 0.0875):
        for N in (20, 3, 1):
            reseau, airs = maille(N, isolant)
            T, P = simuler(*reseau, Td, consigne(t), np.full((len(t), 3, 1), 200), h, airs)
            face = T[:, 0] - (T[:, 0] - T[:, 2]) / (1 + 0.5 / N)
            print(f"{N:2}  {P[t > 0].sum() * h / 3.6e6:.1f} kWh  {face[jour].min():.1f} °C")
