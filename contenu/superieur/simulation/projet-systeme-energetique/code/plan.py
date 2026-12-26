import numpy as np
from scipy.optimize import linprog
from bilan import soleil, maison, prix

def plan(B, P, depart=0.0):
    I, Z = np.eye(24), np.zeros((24, 24))
    bilan = [I, -I, -I, I, Z]  # a - v - c + d = maison - soleil
    stock = [Z, Z, -0.95 * I, I / 0.95, I - np.eye(24, k=-1)]
    droite = np.r_[maison - soleil, depart, np.zeros(23)]
    cout = np.r_[prix, np.full(24, -8), np.zeros(72)]
    bornes = [(0, None)] * 48 + [(0, P)] * 48 + [(0, B)] * 24
    return linprog(cout, A_eq=np.block([bilan, stock]), b_eq=droite, bounds=bornes)

r = plan(3, 1.5)
a, v, c, d, E = r.x.reshape(5, 24)
print(f"facture {r.fun:.2f} centimes ; charge de nuit {c[:6].sum():.2f} kWh")
print(f"c et d ensemble : {np.minimum(c, d).max():z.2f} kW")
print(f"mu taille {-r.upper.marginals[96:].sum():.2f} ; essai {r.fun - plan(3.1, 1.5).fun:.3f} pour 0.1 kWh")
print(f"mu stock  {-r.eqlin.marginals[24]:.2f} ; essai {r.fun - plan(3, 1.5, 0.1).fun:.3f} pour 0.1 kWh")
