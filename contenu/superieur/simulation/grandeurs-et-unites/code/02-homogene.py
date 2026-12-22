from fractions import Fraction

# exposants : (metre, seconde)
h = (1, 0)
g = (1, -2)

def quotient(a, b):
    return tuple(i - j for i, j in zip(a, b))

def puissance(a, p):
    return tuple(i * p for i in a)

A = quotient(h, g)
B = puissance(quotient(h, g), Fraction(1, 2))
for nom, (m, s) in {"h/g": A, "√(h/g)": B, "√(2h/g)": B}.items():
    print(f"{nom:7} m^{m} s^{s} {(m, s) == (0, 1)}")
