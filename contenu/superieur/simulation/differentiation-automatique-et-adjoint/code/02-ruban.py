ruban = []
class Noeud:
    def __init__(s, v, parents=()):
        s.v, s.parents, s.mu = v, parents, 0.0
        ruban.append(s)
    def __add__(a, b):
        b = b if isinstance(b, Noeud) else Noeud(b)
        return Noeud(a.v + b.v, [(a, 1), (b, 1)])
    def __mul__(a, b):
        b = b if isinstance(b, Noeud) else Noeud(b)
        return Noeud(a.v * b.v, [(a, b.v), (b, a.v)])
    __radd__, __rmul__ = __add__, __mul__

T0, P = Noeud(20), Noeud(0.4)
e = 0.9 * T0 + 2.5 * P + 0.5 + (-20)
f = 20 * P * P + 4 * e * e
f.mu = 1.0
for n in reversed(ruban):                 # de la fin vers le début
    for p, pente in n.parents:
        p.mu += pente * n.mu              # += : on ajoute
print(f"f = {f.v:.2f} c, T0 : {T0.mu:.2f} c/°C, P : {P.mu:.2f} c/kW, {len(ruban)} cases")
