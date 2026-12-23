import numpy as np
from pas import simuler
from reseau import logement

def consigne(t):
    jour = ((t - 1e-6) % 24 >= 6) & ((t - 1e-6) % 24 < 22)
    return np.where(jour[:, None], [20, 17, 20], 17.0)[..., None]

def meteo(h, n=1, lent=0):  # une semaine de mise en route, puis n semaines
    t = np.arange(1, (n + 1) * 604800 // h + 1) * h / 3600 - 168
    Td = 4 * np.cos(np.pi * (t - 15) / 12) - 3 * np.sin(np.pi * t / 84)
    return t, Td + lent * np.cos(np.pi * np.maximum(t, 0) / (84 * n))

if __name__ == "__main__":
    for mur in (80, 10):
        for h in (3600, 1800, 900):
            t, Td = meteo(h)
            T, P = simuler(*logement(mur), Td, consigne(t), np.full((len(t), 3, 1), 200), h)
            pointe = P[t > 0].max()
            P, Td = P[t > 0].sum(axis=(1, 2)) * h / 3.6e6, Td[t > 0]  # kWh par pas
            print(f"{mur} W/K  {h:4} s  {P.sum():.1f} kWh  {(P / (2.6 + 0.05 * Td)).sum():.1f} kWh  {pointe:.0f} W")
