from math import exp

def simpson(f, a, b):
    return (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b))

def aire(f, a, b, tol):
    m = (a + b) / 2
    un = simpson(f, a, b)
    deux = simpson(f, a, m) + simpson(f, m, b)
    erreur = abs(deux - un) / 15
    if erreur <= tol:
        print(f"{a:6.4f} -> {b:7.4f} h : {erreur:.3f} Wh")
        return deux
    return aire(f, a, m, tol / 2) + aire(f, m, b, tol / 2)

f = lambda t: 300 + 1500 * exp(-4 * t)  # W, t en heures
print(f"{aire(f, 0, 10, 1):.2f} Wh")
