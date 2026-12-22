def p(t):
    return 1.5 * t**2 - 0.05 * t**3

for h in [5, 2, 1, 0.1, 0.01, 0.001]:
    taux = (p(5 + h) - p(5)) / h
    print(f"h = {h:5} s : {taux:.3f} m/s")
