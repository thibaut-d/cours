class Dual:
    def __init__(s, v, d=0.0):
        s.v, s.d = v, d                        # valeur, dérivée
    def __add__(a, b):
        b = b if isinstance(b, Dual) else Dual(b)
        return Dual(a.v + b.v, a.d + b.d)
    def __mul__(a, b):
        b = b if isinstance(b, Dual) else Dual(b)
        return Dual(a.v * b.v, a.d * b.v + a.v * b.d)
    __radd__, __rmul__ = __add__, __mul__      # pour 0.9 * T0

def score(T0, P):
    T1 = 0.9 * T0 + 2.5 * P + 0.5
    e = T1 + (-20)
    return 20 * P * P + 4 * e * e

print(f"f = {score(20, 0.4):.2f} c")
for dT0, dP in [(1, 0), (0, 1)]:
    f = score(Dual(20, dT0), Dual(0.4, dP))
    print(f"({dT0} ; {dP}) : f = {f.v:.2f} c, d = {f.d:.2f}")
