import numpy as np

def facture(G, T_d, Q):
    P = np.maximum(0, G * (20 - T_d) - Q)
    return 0.144 * P

x = np.array([40.0, 5.0, 200.0])
u = np.array([4.0, 1.5, 200 / np.sqrt(12)])
f0 = facture(*x)
parts = []
for nom, d in zip(("G", "T_d", "Q"), np.diag(u)):
    pente = (facture(*(x + d / 100)) - f0) / (d.sum() / 100)
    parts.append(pente * d.sum())
    bas, haut = facture(*(x - 2 * d)) - f0, facture(*(x + 2 * d)) - f0
    print(f"{nom:3} : {parts[-1]:+6.2f} €   ±2u : {bas:+6.2f} {haut:+6.2f} €")
print(f"{f0:.2f} €, u_c = {np.sqrt(np.sum(np.square(parts))):.2f} €")
