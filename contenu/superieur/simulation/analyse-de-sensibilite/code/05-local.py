import numpy as np

def facture(G, Td, Q, Tc, C):  # euros pour un mois ; C ne sert pas
    return 0.144 * np.maximum(0, G * (Tc - Td) - Q)

noms = ["G", "T_d", "Q", "T_c", "C"]
u = np.array([4, 1.5, 100 / 3**0.5, 0.5, 0.144])
for x in ([40, 5, 200, 20, 1.44], [40, 14, 250, 20, 1.44]):
    effets = []
    for i in range(5):
        h = np.zeros(5)
        h[i] = 0.01 * u[i]
        effets.append((facture(*(x + h)) - facture(*(x - h))) / 0.02)
    e = np.array(effets)
    total = (e**2).sum()
    print(f"{facture(*x):.2f} €   u_c = {total**0.5:.2f} €")
    for nom, v in zip(noms, e):
        part = f"{100 * v**2 / total:5.1f} %" if total else "    ?"
        print(f"  {nom:4}{v:z8.2f} € {part}")
