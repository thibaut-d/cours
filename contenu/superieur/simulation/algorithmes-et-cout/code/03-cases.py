def plus_pleine(valeurs, m):
    cases = []
    for i in range(m):
        cases.append([])
    for x in valeurs:
        cases[x % m].append(x)
    pire = 0
    for c in cases:
        pire = max(pire, len(c))
    return pire

m = 1000
print(plus_pleine(range(0, 7000, 7), m))
print(plus_pleine(range(0, 1_000_000, 1000), m))
