from math import factorial, pi, sin

x = pi / 4
P = 0
signe = 1
for n in range(1, 11, 2):
    P = P + signe * x**n / factorial(n)
    signe = -signe
    borne = x**(n + 2) / factorial(n + 2)
    erreur = abs(sin(x) - P)
    print(f"{n} : {borne:.2e} {erreur:.2e}")
