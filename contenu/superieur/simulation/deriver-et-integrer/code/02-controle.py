from math import exp

def D(t):
    return 15 * exp(-t / 10)

h = 0.001
for t in [0, 10, 20]:
    taux = (D(t + h) - D(t)) / h
    A = -1.5 * exp(-t / 10)
    B = 15 * exp(-t / 10)
    print(f"{t:2} h : {taux:6.3f}   A {A:6.3f}   B {B:6.3f}")
