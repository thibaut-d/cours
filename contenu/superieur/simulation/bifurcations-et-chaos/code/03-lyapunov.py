from math import log

for r in (2.8, 3.2, 3.5, 3.83, 3.9, 4.0):
    x = 0.2
    for i in range(10_000):  # le debut, a jeter
        x = r * x * (1 - x)
    suite, somme = [], 0
    for i in range(100_000):
        suite.append(x)
        somme += log(abs(r * (1 - 2 * x)))
        x = r * x * (1 - x)
    periode = "-"
    for k in range(64, 0, -1):
        if all(abs(suite[i + k] - suite[i]) < 1e-6 for i in range(100)):
            periode = k
    print(f"r = {r:.2f} : {periode} ; {somme / len(suite):4.1f}")
